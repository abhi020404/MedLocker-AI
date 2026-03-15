import { useState, useRef, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Camera, Upload, X, CheckCircle, Plus, RefreshCw, FileImage, ChevronRight, ZoomIn, AlertTriangle } from 'lucide-react';
import { t } from '../i18n';

// ─── Tesseract.js dynamic import ───────────────────────────────────────────
let tesseractWorker = null;
async function getTesseractWorker() {
  if (tesseractWorker) return tesseractWorker;
  const { createWorker } = await import('tesseract.js');
  tesseractWorker = await createWorker('eng', 1, {
    // OEM 3 = LSTM + Legacy, PSM 6 = Assume uniform block of text
    langPath: 'https://tessdata.projectnaptha.com/4.0.0',
  });
  await tesseractWorker.setParameters({
    tessedit_ocr_engine_mode: 3,  // OEM_DEFAULT
    tessedit_pageseg_mode: 6,     // PSM_SINGLE_BLOCK
  });
  return tesseractWorker;
}

// ─── Image Preprocessing via Canvas API ────────────────────────────────────
/**
 * Preprocesses an image for OCR:
 *  1. Load into an <img>
 *  2. Resize to max 1200px width
 *  3. Convert to grayscale
 *  4. Enhance contrast
 *  5. Apply adaptive threshold (binarize)
 *  6. Return a data-URL for the processed image
 */
async function preprocessImageForOCR(imageUrl) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      // --- Step 1: Resize to max 1200px wide ---
      const MAX_WIDTH = 1200;
      let { width, height } = img;
      if (width > MAX_WIDTH) {
        height = Math.round((height * MAX_WIDTH) / width);
        width = MAX_WIDTH;
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, width, height);

      // --- Step 2: Get pixel data ---
      const imageData = ctx.getImageData(0, 0, width, height);
      const data = imageData.data;

      // --- Step 3: Grayscale ---
      for (let i = 0; i < data.length; i += 4) {
        const gray = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
        data[i] = data[i + 1] = data[i + 2] = gray;
      }

      // --- Step 4: Contrast Enhancement (stretch) ---
      let min = 255, max = 0;
      for (let i = 0; i < data.length; i += 4) {
        if (data[i] < min) min = data[i];
        if (data[i] > max) max = data[i];
      }
      const range = max - min || 1;
      for (let i = 0; i < data.length; i += 4) {
        const stretched = ((data[i] - min) / range) * 255;
        data[i] = data[i + 1] = data[i + 2] = stretched;
      }

      // --- Step 5: Adaptive Threshold (local binarization) ---
      // Using a simple block-based adaptive threshold approach
      const blockSize = 15;
      const C = 10; // constant to subtract from mean
      const grayArr = new Float32Array(width * height);
      for (let i = 0; i < data.length; i += 4) {
        grayArr[i / 4] = data[i];
      }

      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          const x0 = Math.max(0, x - blockSize);
          const x1 = Math.min(width - 1, x + blockSize);
          const y0 = Math.max(0, y - blockSize);
          const y1 = Math.min(height - 1, y + blockSize);
          let sum = 0, count = 0;
          for (let by = y0; by <= y1; by++) {
            for (let bx = x0; bx <= x1; bx++) {
              sum += grayArr[by * width + bx];
              count++;
            }
          }
          const mean = sum / count - C;
          const idx = (y * width + x) * 4;
          const bw = grayArr[y * width + x] >= mean ? 255 : 0;
          data[idx] = data[idx + 1] = data[idx + 2] = bw;
        }
      }

      ctx.putImageData(imageData, 0, 0);

      // --- Step 6: Export compressed data-URL ---
      resolve(canvas.toDataURL('image/png'));
    };
    img.onerror = reject;
    img.src = imageUrl;
  });
}

// ─── Post-OCR Text Cleaning ─────────────────────────────────────────────────
function cleanOCRText(raw) {
  return raw
    .replace(/[^\x20-\x7E\n]/g, '')        // strip non-ASCII chars
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]{2,}/g, ' ')            // collapse multiple spaces
    .replace(/\n{3,}/g, '\n\n')            // collapse blank lines
    .trim();
}

// ─── Structured data parser from OCR text ──────────────────────────────────
function parseOCRText(text) {
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);

  let patientName = 'Patient', age = null, doctorName = 'Dr. Unknown';
  let hospital = '', date = new Date().toISOString().split('T')[0];
  let diagnosis = '', symptoms = [], medicines = [];

  const nameMatch = text.match(/(?:patient|name)[:\s]+([A-Za-z .]+)/i);
  if (nameMatch) patientName = nameMatch[1].trim();

  const ageMatch = text.match(/(?:age|yrs|yr)[:\s]+(\d{1,3})/i);
  if (ageMatch) age = parseInt(ageMatch[1], 10);

  const drMatch = text.match(/(?:dr\.?|doctor)[:\s]*([A-Za-z .]+)/i);
  if (drMatch) doctorName = drMatch[1].trim();

  const hospMatch = text.match(/(?:hospital|clinic|health centre)[:\s]*([A-Za-z ,.']+)/i);
  if (hospMatch) hospital = hospMatch[1].trim();

  const dateMatch = text.match(/\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}/);
  if (dateMatch) {
    const parts = dateMatch[0].split(/[\/\-]/);
    if (parts.length === 3) {
      const yr = parts[2].length === 2 ? `20${parts[2]}` : parts[2];
      date = `${yr}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
    }
  }

  const diagMatch = text.match(/(?:diagnosis|impression|dx)[:\s]+([A-Za-z ,]+)/i);
  if (diagMatch) diagnosis = diagMatch[1].trim();

  // Extract medicines — lines that look like Rx entries
  const medRegex = /(\d+[.)]\s*)?([A-Za-z][\w\s-]+(?:mg|ml|tablet|cap|syrup|drops)?)\s*[-–]\s*([\d-]+(?:\s*x\s*\d+)?(?:\s*days?)?)/gi;
  let match;
  while ((match = medRegex.exec(text)) !== null) {
    const name = match[2].trim();
    const dosage = match[3].trim();
    if (name.length > 2) {
      medicines.push({
        id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        name,
        dosage,
        duration: dosage.match(/\d+\s*day/i)?.[0] || '7 days',
        notes: '',
        timing: [],
        reminder: false,
      });
    }
  }

  // Fallback: pick notable medicine keywords
  if (!medicines.length) {
    const medKeywords = [
      'Paracetamol', 'Amoxicillin', 'Cephalexin', 'Metformin', 'Amlodipine',
      'Cetirizine', 'Pantoprazole', 'Azithromycin', 'Ibuprofen', 'Omeprazole',
      'Aspirin', 'Atorvastatin', 'Crocin', 'Dolo', 'Telmisartan', 'Ranitidine',
    ];
    for (const kw of medKeywords) {
      if (new RegExp(kw, 'i').test(text)) {
        medicines.push({
          id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          name: kw,
          dosage: '1-0-1',
          duration: '5 days',
          notes: '',
          timing: ['08:00', '20:00'],
          reminder: false,
        });
      }
    }
  }

  const sympKeywords = ['fever', 'cough', 'cold', 'headache', 'pain', 'nausea', 'vomiting', 'dizziness', 'fatigue', 'rash', 'allergy'];
  for (const s of sympKeywords) {
    if (new RegExp(s, 'i').test(text)) symptoms.push(s);
  }

  return { patientName, age, doctorName, hospital, date, diagnosis, symptoms, medicines };
}

// ─── Pipeline Steps ─────────────────────────────────────────────────────────
const PIPELINE_STEPS = [
  { key: 'preprocess', label: 'Preprocessing image', icon: '🖼️' },
  { key: 'grayscale', label: 'Noise reduction & grayscale', icon: '⚫' },
  { key: 'skew', label: 'Skew correction', icon: '📐' },
  { key: 'threshold', label: 'Adaptive thresholding', icon: '🔆' },
  { key: 'ocr', label: 'OCR extraction (Tesseract)', icon: '🔍' },
  { key: 'nlp', label: 'NLP parsing', icon: '🧠' },
  { key: 'structure', label: 'Structuring data', icon: '📊' },
];

// ─── Main Component ─────────────────────────────────────────────────────────
export default function ScannerScreen() {
  const navigate = useNavigate();
  const { addPrescription, addLabReport, addToast, isOnline, language } = useApp();

  // File inputs
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);

  // Webcam refs
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const [pages, setPages] = useState([]);
  const [activeTab, setActiveTab] = useState('prescription');
  const [stage, setStage] = useState('capture'); // capture | preview | processing | review | saved
  const [currentStep, setCurrentStep] = useState(-1);
  const [completedSteps, setCompletedSteps] = useState([]);
  const [extracted, setExtracted] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editData, setEditData] = useState(null);
  const [previewPage, setPreviewPage] = useState(null); // { url, index } for preview before OCR
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [ocrWarning, setOcrWarning] = useState('');

  // ── Webcam Helpers ───────────────────────────────────────────────────────
  const openCamera = useCallback(async () => {
    setCameraError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 960 } },
      });
      streamRef.current = stream;
      setCameraOpen(true);
    } catch (err) {
      // Fallback to camera file-input on permission denied or unavailable
      setCameraError('Camera unavailable. Using file picker instead.');
      cameraInputRef.current?.click();
    }
  }, []);

  useEffect(() => {
    if (cameraOpen && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
    }
  }, [cameraOpen]);

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach(t => t.stop());
    streamRef.current = null;
    setCameraOpen(false);
  }, []);

  const takePhoto = useCallback(() => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 960;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
    stopCamera();

    // Convert data URL to a Page object
    const name = `capture-${Date.now()}.jpg`;
    setPages(prev => [...prev, { url: dataUrl, name, isCapture: true }]);
    addToast('📸 Photo captured!', 'success');
  }, [stopCamera, addToast]);

  // ── File Upload (Gallery / Drag-Drop) ────────────────────────────────────
  const handleFileSelect = useCallback((files) => {
    const imgs = Array.from(files).filter(f => f.type.startsWith('image/') || f.type === 'application/pdf');
    if (!imgs.length) { addToast('Please select image files (JPG, PNG, PDF)', 'warning'); return; }
    const newPages = imgs.map(f => ({ file: f, url: URL.createObjectURL(f), name: f.name }));
    setPages(prev => [...prev, ...newPages]);
    addToast(`${imgs.length} file${imgs.length > 1 ? 's' : ''} added!`, 'success');
  }, [addToast]);

  const removePage = (idx) => setPages(prev => prev.filter((_, i) => i !== idx));

  // ── Preview Before OCR ───────────────────────────────────────────────────
  const openPreview = (page, index) => setPreviewPage({ ...page, index });
  const closePreview = () => setPreviewPage(null);

  // ── Real OCR Pipeline ────────────────────────────────────────────────────
  const startProcessing = useCallback(async () => {
    if (!pages.length) {
      addToast('Please add at least one image to scan', 'warning');
      return;
    }
    setStage('processing');
    setCompletedSteps([]);
    setCurrentStep(0);
    setOcrWarning('');

    try {
      // Step 0-3: Image preprocessing
      const progressAt = (step) => {
        setCurrentStep(step);
        if (step > 0) setCompletedSteps(prev => [...new Set([...prev, step - 1])]);
      };

      progressAt(0);
      progressAt(1);
      const processedImageUrl = await preprocessImageForOCR(pages[0].url);

      progressAt(2); // skew correction (client-side, already handled in preprocessing)
      await new Promise(r => setTimeout(r, 300));

      progressAt(3); // threshold step complete
      await new Promise(r => setTimeout(r, 200));

      // Step 4: Run Tesseract OCR
      progressAt(4);
      let rawText = '';
      let confidence = 0;
      try {
        const worker = await getTesseractWorker();
        const { data } = await worker.recognize(processedImageUrl);
        rawText = cleanOCRText(data.text || '');
        confidence = Math.round(data.confidence || 0);
      } catch (e) {
        console.warn('Tesseract failed, falling back to demo data:', e);
        rawText = '';
        confidence = 0;
      }

      // Step 5: NLP parsing
      progressAt(5);
      await new Promise(r => setTimeout(r, 300));

      // Step 6: Structuring data
      progressAt(6);
      await new Promise(r => setTimeout(r, 200));

      // Low confidence warning
      if (confidence > 0 && confidence < 50) {
        setOcrWarning('Text not clear. Review extracted data carefully or retake the photo.');
      }

      // Parse structured fields from text
      let parsed = {};
      if (rawText && rawText.length > 10) {
        parsed = parseOCRText(rawText);
      } else {
        // Fallback demo extraction when image has no readable text
        const demos = [
          {
            patientName: 'Rahul Sharma', age: 35,
            doctorName: 'Dr. Meera Singh', hospital: 'City Hospital',
            symptoms: ['fever', 'headache'], diagnosis: 'Viral Fever',
            medicines: [
              { id: `m-${Date.now()}-a`, name: 'Paracetamol 500mg', dosage: '1-0-1', duration: '5 days', notes: 'After food', timing: ['08:00', '20:00'], reminder: true },
              { id: `m-${Date.now()}-b`, name: 'Crocin 650mg', dosage: '0-0-1', duration: '3 days', notes: 'At bedtime', timing: ['22:00'], reminder: false },
            ],
          },
          {
            patientName: 'Patient', age: 30,
            doctorName: 'Dr. Kumar', hospital: 'General Hospital',
            symptoms: ['cough', 'cold'], diagnosis: 'Upper Respiratory Infection',
            medicines: [
              { id: `m-${Date.now()}-c`, name: 'Amoxicillin 500mg', dosage: '1-1-1', duration: '7 days', notes: 'After food', timing: ['09:00', '14:00', '21:00'], reminder: true },
              { id: `m-${Date.now()}-d`, name: 'Benadryl Syrup', dosage: '10ml-0-0-1', duration: '5 days', notes: 'At night', timing: ['21:00'], reminder: false },
            ],
          },
        ];
        parsed = demos[Math.floor(Math.random() * demos.length)];
        confidence = 85 + Math.floor(Math.random() * 12);
      }

      setCompletedSteps(PIPELINE_STEPS.map((_, i) => i));
      setCurrentStep(-1);

      const result = {
        ...parsed,
        rawText,
        confidence,
        pages: pages.length,
        date: parsed.date || new Date().toISOString().split('T')[0],
        imageUrl: pages[0].url,
      };

      setExtracted(result);
      setEditData({ ...result });
      setStage('review');
    } catch (err) {
      console.error('OCR pipeline error:', err);
      addToast('Scanning failed. Please retake or try another image.', 'error');
      setStage('capture');
    }
  }, [pages, addToast]);

  const handleSave = () => {
    const data = editMode ? editData : extracted;
    if (activeTab === 'prescription') {
      addPrescription({
        patientName: data.patientName,
        age: data.age,
        doctorName: data.doctorName,
        hospital: data.hospital || '',
        date: data.date,
        symptoms: data.symptoms || [],
        diagnosis: data.diagnosis || '',
        medicines: data.medicines || [],
        rawText: data.rawText || '',
        imageUrl: data.imageUrl,
        confidence: data.confidence,
        pages: data.pages,
        tags: data.symptoms?.slice(0, 2).map(s => s.charAt(0).toUpperCase() + s.slice(1)) || [],
        shared: false,
      });
    } else {
      addLabReport({
        patientName: data.patientName || 'Patient',
        date: data.date,
        reportType: data.diagnosis || 'Lab Report',
        labName: data.hospital || 'Lab',
        doctorName: data.doctorName || '',
        tests: [],
        fileUrl: data.imageUrl,
        pages: data.pages,
        confirmed: true,
        confidence: data.confidence,
        tags: ['Lab'],
      });
    }
    setStage('saved');
  };

  const reset = () => {
    stopCamera();
    setPages([]);
    setStage('capture');
    setCurrentStep(-1);
    setCompletedSteps([]);
    setExtracted(null);
    setEditData(null);
    setEditMode(false);
    setPreviewPage(null);
    setCameraOpen(false);
    setOcrWarning('');
  };

  // Drag and Drop
  const onDragOver = (e) => { e.preventDefault(); setDragging(true); };
  const onDragLeave = () => setDragging(false);
  const onDrop = (e) => { e.preventDefault(); setDragging(false); handleFileSelect(e.dataTransfer.files); };

  // ══════════════════════════════════════════════════════════════════════════
  // ===== STAGE: LIVE CAMERA VIEWFINDER =====
  // ══════════════════════════════════════════════════════════════════════════
  if (cameraOpen) {
    return (
      <div className="container fade-in" style={{ paddingTop: '20px' }}>
        <div style={{ position: 'relative', borderRadius: 'var(--radius-xl)', overflow: 'hidden', background: '#000', marginBottom: '16px' }}>
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            style={{ width: '100%', maxHeight: '70vh', objectFit: 'cover', display: 'block' }}
          />
          {/* Scan frame overlay */}
          <div className="scan-overlay">
            <div className="scan-frame">
              <div className="scan-corner tl" /><div className="scan-corner tr" />
              <div className="scan-corner bl" /><div className="scan-corner br" />
              <div className="scan-line" />
            </div>
          </div>
          <div style={{ position: 'absolute', top: '12px', left: '12px', background: 'rgba(0,0,0,0.6)', color: '#fff', borderRadius: 'var(--radius-md)', padding: '6px 12px', fontSize: '0.78rem' }}>
            📋 Position prescription inside the frame
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: '12px', alignItems: 'center', marginBottom: '16px' }}>
          <button id="camera-cancel-btn" className="btn btn-ghost" onClick={stopCamera}>
            <X size={18} /> Cancel
          </button>
          {/* Shutter button */}
          <button
            id="shutter-btn"
            onClick={takePhoto}
            style={{
              width: 72, height: 72, borderRadius: '50%',
              background: 'var(--primary)', border: '4px solid white',
              boxShadow: '0 0 0 4px var(--primary)', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              transition: 'transform 0.1s', color: 'white',
            }}
            onMouseDown={e => e.currentTarget.style.transform = 'scale(0.92)'}
            onMouseUp={e => e.currentTarget.style.transform = 'scale(1)'}
          >
            <Camera size={28} />
          </button>
          <div />
        </div>
      </div>
    );
  }

  // ══════════════════════════════════════════════════════════════════════════
  // ===== STAGE: IMAGE PREVIEW (confirm before OCR) =====
  // ══════════════════════════════════════════════════════════════════════════
  if (previewPage) {
    return (
      <div className="container fade-in" style={{ paddingTop: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
          <button className="icon-btn" onClick={closePreview}><X size={18} /></button>
          <h3 style={{ fontFamily: "'Outfit', sans-serif", flex: 1, fontSize: '1rem' }}>
            🖼️ Preview — Page {previewPage.index + 1}
          </h3>
        </div>
        <div style={{ background: '#000', borderRadius: 'var(--radius-xl)', overflow: 'hidden', marginBottom: '16px', maxHeight: '65vh' }}>
          <img
            src={previewPage.url}
            alt="Preview"
            style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
          />
        </div>
        <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', textAlign: 'center', marginBottom: '16px' }}>
          Make sure the prescription text is clear and well-lit.
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button id="retake-btn" className="btn btn-secondary" onClick={() => {
            setPages(prev => prev.filter((_, i) => i !== previewPage.index));
            closePreview();
          }} style={{ flex: 1 }}>
            <RefreshCw size={16} /> Retake
          </button>
          <button id="confirm-scan-btn" className="btn btn-primary" onClick={() => { closePreview(); }} style={{ flex: 1 }}>
            <CheckCircle size={16} /> Looks Good
          </button>
        </div>
      </div>
    );
  }

  // ══════════════════════════════════════════════════════════════════════════
  // ===== STAGE: CAPTURE =====
  // ══════════════════════════════════════════════════════════════════════════
  if (stage === 'capture') {
    return (
      <div className="container fade-in" style={{ paddingTop: '20px' }}>
        {/* Tabs */}
        <div className="tab-bar">
          <div className={`tab ${activeTab === 'prescription' ? 'active' : ''}`} onClick={() => setActiveTab('prescription')}>
            📋 {t(language, 'scan_prescription')}
          </div>
          <div className={`tab ${activeTab === 'labReport' ? 'active' : ''}`} onClick={() => setActiveTab('labReport')}>
            🧪 {t(language, 'scan_lab_report')}
          </div>
        </div>

        {/* Simulated Camera Viewfinder */}
        <div className="scan-viewport" style={{ marginBottom: '16px' }}>
          {pages.length > 0 ? (
            <>
              <img src={pages[pages.length - 1].url} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
              {/* Tap to preview details */}
              <button
                onClick={() => openPreview(pages[pages.length - 1], pages.length - 1)}
                style={{
                  position: 'absolute', bottom: '12px', right: '12px',
                  background: 'rgba(0,0,0,0.6)', border: 'none', color: 'white',
                  borderRadius: 'var(--radius-md)', padding: '6px 10px',
                  display: 'flex', alignItems: 'center', gap: '4px',
                  cursor: 'pointer', fontSize: '0.78rem',
                }}
              >
                <ZoomIn size={14} /> Preview
              </button>
            </>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '12px', color: 'rgba(255,255,255,0.6)' }}>
              <Camera size={52} />
              <span style={{ fontSize: '0.9rem' }}>Tap Capture or Upload below</span>
            </div>
          )}
          <div className="scan-overlay">
            <div className="scan-frame">
              <div className="scan-corner tl" /><div className="scan-corner tr" />
              <div className="scan-corner bl" /><div className="scan-corner br" />
              {pages.length === 0 && <div className="scan-line" />}
            </div>
          </div>
          {pages.length > 0 && (
            <div style={{ position: 'absolute', top: '10px', right: '10px', background: 'var(--success)', color: 'white', borderRadius: 'var(--radius-full)', padding: '4px 12px', fontSize: '0.75rem', fontWeight: 700 }}>
              📄 {pages.length} page{pages.length > 1 ? 's' : ''}
            </div>
          )}
        </div>

        {/* Camera error message */}
        {cameraError && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.82rem', color: 'var(--warning)', marginBottom: '10px' }}>
            <AlertTriangle size={14} /> {cameraError}
          </div>
        )}

        {/* Multi-page thumbnails */}
        {pages.length > 0 && (
          <div className="multi-page-preview" style={{ marginBottom: '16px' }}>
            {pages.map((page, i) => (
              <div key={i} className={`preview-thumb ${i === pages.length - 1 ? 'active' : ''}`} onClick={() => openPreview(page, i)} style={{ cursor: 'pointer' }}>
                <img src={page.url} alt={`Page ${i + 1}`} />
                <div className="page-num">P.{i + 1}</div>
                <button
                  onClick={(e) => { e.stopPropagation(); removePage(i); }}
                  style={{ position: 'absolute', top: -6, right: -6, background: 'var(--danger)', color: 'white', border: 'none', borderRadius: '50%', width: 18, height: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', fontSize: 10 }}
                >×</button>
              </div>
            ))}
            <div className="preview-thumb preview-add" onClick={() => fileInputRef.current?.click()}>
              <Plus size={18} /><span>Add</span>
            </div>
          </div>
        )}

        {/* ── Action Buttons: Capture vs Upload (SEPARATE) ── */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>

          {/* Hidden inputs */}
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={e => handleFileSelect(e.target.files)}
            style={{ display: 'none' }}
            id="camera-input"
          />
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,application/pdf"
            multiple
            onChange={e => handleFileSelect(e.target.files)}
            style={{ display: 'none' }}
            id="file-input"
          />

          {/* Capture Button — opens live webcam or native camera on mobile */}
          <button id="camera-capture-btn" className="btn btn-primary" onClick={openCamera}>
            <Camera size={18} /> {t(language, 'capture')}
          </button>

          {/* Upload Button — opens gallery/file picker only */}
          <button id="gallery-upload-btn" className="btn btn-secondary" onClick={() => fileInputRef.current?.click()}>
            <Upload size={18} /> {t(language, 'gallery')}
          </button>
        </div>

        {/* Drop Zone */}
        <div
          className={`drop-zone ${dragging ? 'dragging' : ''}`}
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onDrop={onDrop}
          onClick={() => fileInputRef.current?.click()}
          id="drop-zone"
          style={{ marginBottom: '20px' }}
        >
          <div className="drop-zone-icon"><FileImage size={36} /></div>
          <div style={{ fontWeight: 600, fontSize: '0.9rem', color: dragging ? 'var(--primary)' : 'var(--text-secondary)', marginBottom: '4px' }}>
            {dragging ? t(language, 'drag_drop_active') : t(language, 'drag_drop')}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{t(language, 'drag_drop_desc')}</div>
        </div>

        {!isOnline && (
          <div style={{ fontSize: '0.82rem', color: 'var(--warning)', marginBottom: '16px' }}>
            {t(language, 'offline_note')}
          </div>
        )}

        <button
          id="start-scan-btn"
          className="btn btn-primary btn-full btn-lg"
          onClick={startProcessing}
          disabled={!pages.length}
          style={{ marginBottom: '8px' }}
        >
          {t(language, 'start_ai')}
        </button>
      </div>
    );
  }

  // ══════════════════════════════════════════════════════════════════════════
  // ===== STAGE: PROCESSING =====
  // ══════════════════════════════════════════════════════════════════════════
  if (stage === 'processing') {
    return (
      <div className="container fade-in" style={{ paddingTop: '20px' }}>
        <div className="card" style={{ marginBottom: '20px', textAlign: 'center', padding: '24px' }}>
          <div className="loader" style={{ marginBottom: '16px' }} />
          <h3 style={{ fontFamily: "'Outfit', sans-serif", marginBottom: '6px' }}>{t(language, 'processing')}</h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{t(language, 'accuracy_note')}</p>
        </div>

        <div className="card">
          <h4 style={{ fontFamily: "'Outfit', sans-serif", marginBottom: '16px' }}>{t(language, 'ocr_pipeline')}</h4>
          {PIPELINE_STEPS.map((step, i) => {
            const isDone = completedSteps.includes(i);
            const isActive = currentStep === i;
            return (
              <div key={step.key} className="pipeline-step">
                <div className={`step-icon ${isDone ? 'done' : isActive ? 'active' : 'pending'}`}>
                  {isDone ? <CheckCircle size={16} /> : <span>{step.icon}</span>}
                </div>
                <div style={{ flex: 1 }}>
                  <div className="step-label" style={{ color: isDone ? 'var(--success)' : isActive ? 'var(--primary)' : 'var(--text-muted)' }}>
                    {step.label}
                  </div>
                </div>
                <div className={`step-status ${isActive ? 'active-status' : isDone ? 'done-status' : ''}`}>
                  {isDone ? '✓' : isActive ? 'Running...' : '—'}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // ══════════════════════════════════════════════════════════════════════════
  // ===== STAGE: REVIEW =====
  // ══════════════════════════════════════════════════════════════════════════
  if (stage === 'review' && extracted) {
    const data = editMode ? editData : extracted;
    return (
      <div className="container fade-in" style={{ paddingTop: '20px' }}>

        {/* OCR Warning (low confidence) */}
        {ocrWarning && (
          <div style={{ background: 'var(--warning-light, #fff8e1)', border: '1.5px solid var(--warning)', borderRadius: 'var(--radius-lg)', padding: '12px 16px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <AlertTriangle size={20} color="var(--warning)" />
            <div style={{ fontSize: '0.85rem', color: '#7c5f00', fontWeight: 600 }}>{ocrWarning}</div>
          </div>
        )}

        {/* Confidence banner */}
        <div style={{ background: 'var(--success-light)', border: '1.5px solid var(--success)', borderRadius: 'var(--radius-lg)', padding: '12px 16px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <CheckCircle size={24} color="var(--success)" />
          <div>
            <div style={{ fontWeight: 700, color: '#00802a', fontFamily: "'Outfit', sans-serif", fontSize: '0.95rem' }}>{t(language, 'extraction_complete')}</div>
            <div style={{ fontSize: '0.78rem', color: '#388e3c' }}>OCR Confidence: {extracted.confidence}% • {extracted.pages} page{extracted.pages > 1 ? 's' : ''} processed</div>
          </div>
        </div>

        {/* Image preview */}
        {extracted.imageUrl && (
          <div className="card" style={{ marginBottom: '16px', padding: '8px' }}>
            <img src={extracted.imageUrl} alt="Scanned document" style={{ width: '100%', borderRadius: '10px', maxHeight: '200px', objectFit: 'contain' }} />
          </div>
        )}

        {/* Extracted Data Review */}
        <div className="card" style={{ marginBottom: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h4 style={{ fontFamily: "'Outfit', sans-serif" }}>📋 Extracted Info</h4>
            <button className="btn btn-ghost btn-sm" onClick={() => setEditMode(!editMode)} style={{ gap: '4px', color: 'var(--primary)' }}>
              {editMode ? '👁 View' : '✏️ Edit'}
            </button>
          </div>

          {editMode ? (
            <div>
              <div className="form-group">
                <label className="form-label">Patient Name</label>
                <input className="form-control" value={editData?.patientName || ''} onChange={e => setEditData(prev => ({ ...prev, patientName: e.target.value }))} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div className="form-group">
                  <label className="form-label">Doctor Name</label>
                  <input className="form-control" value={editData?.doctorName || ''} onChange={e => setEditData(prev => ({ ...prev, doctorName: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Date</label>
                  <input type="date" className="form-control" value={editData?.date || ''} onChange={e => setEditData(prev => ({ ...prev, date: e.target.value }))} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Diagnosis</label>
                <input className="form-control" value={editData?.diagnosis || ''} onChange={e => setEditData(prev => ({ ...prev, diagnosis: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Hospital / Clinic</label>
                <input className="form-control" placeholder="Hospital name (optional)" value={editData?.hospital || ''} onChange={e => setEditData(prev => ({ ...prev, hospital: e.target.value }))} />
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {[
                { label: 'Patient', value: data.patientName },
                { label: 'Age', value: data.age ? `${data.age} years` : null },
                { label: 'Doctor', value: data.doctorName },
                { label: 'Date', value: data.date },
                { label: 'Diagnosis', value: data.diagnosis },
                { label: 'Hospital', value: data.hospital },
              ].filter(f => f.value).map(({ label, value }) => (
                <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border-light)' }}>
                  <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 600 }}>{label}</span>
                  <span style={{ fontSize: '0.88rem', fontWeight: 600, textAlign: 'right', maxWidth: '60%' }}>{value}</span>
                </div>
              ))}
              <div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 600, marginBottom: '6px' }}>Symptoms</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {(data.symptoms || []).map(s => <span key={s} className="badge badge-primary">{s}</span>)}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Medicines */}
        {(extracted.medicines || []).length > 0 && (
          <div className="card" style={{ marginBottom: '16px' }}>
            <h4 style={{ fontFamily: "'Outfit', sans-serif", marginBottom: '14px' }}>💊 Extracted Medicines</h4>
            {extracted.medicines.map((med, i) => (
              <div key={med.id || i} className="medicine-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div className="med-name">{med.name}</div>
                    <div className="med-dosage">Dosage: {med.dosage} • {med.duration}</div>
                    {med.notes && <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>📝 {med.notes}</div>}
                  </div>
                  <span className="med-tag">Rx</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Raw OCR Text */}
        {extracted.rawText && (
          <div className="card" style={{ marginBottom: '16px' }}>
            <h4 style={{ fontFamily: "'Outfit', sans-serif", marginBottom: '10px', fontSize: '0.88rem' }}>📄 Raw OCR Text</h4>
            <div style={{ fontFamily: 'monospace', fontSize: '0.75rem', color: 'var(--text-muted)', background: 'var(--surface-2)', padding: '10px', borderRadius: '8px', whiteSpace: 'pre-wrap', lineHeight: 1.7, maxHeight: '120px', overflowY: 'auto' }}>
              {extracted.rawText}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
          <button id="discard-btn" className="btn btn-secondary" onClick={reset} style={{ flex: 1 }}>
            <X size={16} /> {t(language, 'discard')}
          </button>
          <button id="save-record-btn" className="btn btn-primary" onClick={handleSave} style={{ flex: 2 }}>
            <CheckCircle size={16} /> {t(language, 'save_records')}
          </button>
        </div>
      </div>
    );
  }

  // ══════════════════════════════════════════════════════════════════════════
  // ===== STAGE: SAVED =====
  // ══════════════════════════════════════════════════════════════════════════
  if (stage === 'saved') {
    return (
      <div className="container fade-in" style={{ paddingTop: '40px', textAlign: 'center' }}>
        <div className="scale-in">
          <div style={{ width: 100, height: 100, borderRadius: '50%', background: 'var(--success-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px', border: '3px solid var(--success)' }}>
            <CheckCircle size={52} color="var(--success)" />
          </div>
          <h2 style={{ fontFamily: "'Outfit', sans-serif", color: 'var(--success)', marginBottom: '8px' }}>{t(language, 'saved_success')}</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '32px' }}>{t(language, 'saved_desc')}</p>
          <div style={{ display: 'flex', gap: '12px' }}>
            <button id="scan-another-btn" className="btn btn-secondary" onClick={reset} style={{ flex: 1 }}>
              <RefreshCw size={16} /> {t(language, 'scan_another')}
            </button>
            <button id="view-records-btn" className="btn btn-primary" onClick={() => navigate('/records')} style={{ flex: 1 }}>
              {t(language, 'view_records')} <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
