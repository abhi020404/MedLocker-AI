import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { ArrowLeft, Share2, Trash2, Bell, Clock, Pill, FileText, CheckCircle, AlertCircle } from 'lucide-react';

export default function PrescriptionDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { prescriptions, deletePrescription, shareRecord, addToast, user } = useApp();
  const [showDelete, setShowDelete] = useState(false);
  const [sharing, setSharing] = useState(false);

  const rx = prescriptions.find(p => p.id === id);

  if (!rx) {
    return (
      <div className="container" style={{ paddingTop: '40px', textAlign: 'center' }}>
        <div className="empty-state">
          <div className="empty-icon"><AlertCircle size={36} /></div>
          <div className="empty-title">Record Not Found</div>
          <div className="empty-desc">This prescription may have been deleted.</div>
          <button className="btn btn-primary btn-sm" onClick={() => navigate('/records')} style={{ marginTop: '16px' }}>
            Back to Records
          </button>
        </div>
      </div>
    );
  }

  const handleShare = async () => {
    setSharing(true);
    await shareRecord(rx.id, 'prescription', '');
    setSharing(false);
  };

  const handleDelete = () => {
    deletePrescription(rx.id);
    navigate('/records');
  };

  return (
    <div className="fade-in">
      {/* Back button */}
      <div style={{ padding: '16px 16px 0', display: 'flex', alignItems: 'center', gap: '12px' }}>
        <button className="icon-btn" onClick={() => navigate('/records')} id="back-btn">
          <ArrowLeft size={18} />
        </button>
        <h2 style={{ fontFamily: "'Outfit', sans-serif", flex: 1, fontSize: '1.1rem' }}>Prescription Detail</h2>
        <button id="share-btn" className="icon-btn" onClick={handleShare} disabled={sharing} title="Share">
          <Share2 size={18} />
        </button>
        <button id="delete-detail-btn" className="icon-btn" onClick={() => setShowDelete(true)} title="Delete" style={{ color: 'var(--danger)' }}>
          <Trash2 size={18} />
        </button>
      </div>

      <div className="container" style={{ paddingTop: '16px', paddingBottom: '32px' }}>
        {/* Header card */}
        <div className="card" style={{ background: 'var(--gradient-primary)', color: 'white', marginBottom: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
            <div>
              <div style={{ opacity: 0.8, fontSize: '0.78rem', marginBottom: '4px' }}>📅 {rx.date}</div>
              <h3 style={{ fontFamily: "'Outfit', sans-serif", fontSize: '1.2rem', fontWeight: 800 }}>{rx.doctorName}</h3>
              <div style={{ opacity: 0.85, fontSize: '0.85rem' }}>{rx.hospital}</div>
            </div>
            {rx.confidence && (
              <div style={{ background: 'rgba(255,255,255,0.2)', borderRadius: 'var(--radius-md)', padding: '6px 12px', textAlign: 'center' }}>
                <div style={{ fontSize: '1.2rem', fontWeight: 800 }}>{rx.confidence}%</div>
                <div style={{ fontSize: '0.65rem', opacity: 0.8 }}>OCR Accuracy</div>
              </div>
            )}
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {(rx.tags || rx.symptoms?.slice(0, 3) || []).map(tag => (
              <span key={tag} style={{ background: 'rgba(255,255,255,0.2)', padding: '3px 10px', borderRadius: 'var(--radius-full)', fontSize: '0.75rem', fontWeight: 600 }}>
                {tag}
              </span>
            ))}
            {rx.pages > 1 && <span style={{ background: 'rgba(255,255,255,0.15)', padding: '3px 10px', borderRadius: 'var(--radius-full)', fontSize: '0.72rem' }}>📄 {rx.pages} pages</span>}
          </div>
        </div>

        {/* Patient Info */}
        <div className="card" style={{ marginBottom: '16px' }}>
          <h4 style={{ fontFamily: "'Outfit', sans-serif", marginBottom: '14px' }}>👤 Patient Information</h4>
          {[
            { label: 'Name', value: rx.patientName },
            { label: 'Age', value: rx.age ? `${rx.age} years` : null },
            { label: 'Diagnosis', value: rx.diagnosis },
          ].filter(f => f.value).map(({ label, value }) => (
            <div key={label} style={{ display: 'flex', padding: '8px 0', borderBottom: '1px solid var(--border-light)', gap: '16px' }}>
              <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 600, minWidth: '80px' }}>{label}</span>
              <span style={{ fontSize: '0.88rem', fontWeight: 600 }}>{value}</span>
            </div>
          ))}
          {(rx.symptoms || []).length > 0 && (
            <div style={{ paddingTop: '10px' }}>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 600, marginBottom: '8px' }}>Symptoms</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {rx.symptoms.map(s => <span key={s} className="badge badge-primary">{s}</span>)}
              </div>
            </div>
          )}
        </div>

        {/* Medicines */}
        <div className="card" style={{ marginBottom: '16px' }}>
          <h4 style={{ fontFamily: "'Outfit', sans-serif", marginBottom: '14px' }}>💊 Prescribed Medicines ({(rx.medicines || []).length})</h4>
          {(rx.medicines || []).map((med, i) => (
            <div key={med.id || i} className="medicine-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                <div>
                  <div className="med-name">{med.name}</div>
                  <div className="med-dosage">Dosage: <strong>{med.dosage}</strong></div>
                  <div className="med-dosage">Duration: <strong>{med.duration}</strong></div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
                  <span className="med-tag">Rx</span>
                  {med.reminder && <span className="badge badge-success" style={{ fontSize: '0.65rem' }}>🔔 Reminder</span>}
                </div>
              </div>
              {med.notes && (
                <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', background: 'var(--surface-2)', padding: '6px 10px', borderRadius: '8px' }}>
                  📝 {med.notes}
                </div>
              )}
              {med.timing?.length > 0 && (
                <div style={{ display: 'flex', gap: '6px', marginTop: '8px' }}>
                  <Clock size={12} color="var(--text-muted)" />
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                    {med.timing.map(t => <span key={t} className="badge badge-muted" style={{ fontSize: '0.68rem' }}>{t}</span>)}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Raw OCR Text */}
        {rx.rawText && (
          <div className="card" style={{ marginBottom: '16px' }}>
            <h4 style={{ fontFamily: "'Outfit', sans-serif", marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <FileText size={16} /> Raw OCR Text
            </h4>
            <div style={{ fontFamily: 'monospace', fontSize: '0.78rem', color: 'var(--text-muted)', background: 'var(--surface-2)', padding: '12px', borderRadius: '10px', whiteSpace: 'pre-wrap', lineHeight: 1.7 }}>
              {rx.rawText}
            </div>
          </div>
        )}

        {/* Original Image */}
        {rx.imageUrl && (
          <div className="card" style={{ marginBottom: '16px', padding: '10px' }}>
            <h4 style={{ fontFamily: "'Outfit', sans-serif", marginBottom: '10px', fontSize: '0.9rem' }}>🖼️ Original Document</h4>
            <img src={rx.imageUrl} alt="Original prescription" style={{ width: '100%', borderRadius: '10px', maxHeight: '280px', objectFit: 'contain' }} />
          </div>
        )}

        {/* Share Section */}
        <div className="card" style={{ background: 'var(--surface-2)' }}>
          <h4 style={{ fontFamily: "'Outfit', sans-serif", marginBottom: '12px', fontSize: '0.9rem' }}>📤 Share This Prescription</h4>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '12px' }}>Share securely with your doctor, pharmacist, or family member.</p>
          <button id="share-detail-btn" className="btn btn-primary btn-full" onClick={handleShare} disabled={sharing}>
            <Share2 size={16} /> {sharing ? 'Sharing...' : 'Share Prescription'}
          </button>
        </div>
      </div>

      {/* Delete Modal */}
      {showDelete && (
        <div className="modal-backdrop center" onClick={() => setShowDelete(false)}>
          <div className="modal-card" onClick={e => e.stopPropagation()}>
            <h3 style={{ fontFamily: "'Outfit', sans-serif", marginBottom: '10px', textAlign: 'center' }}>🗑️ Delete Prescription?</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', textAlign: 'center', marginBottom: '20px' }}>
              This will permanently delete the prescription from <strong>{rx.doctorName}</strong> dated <strong>{rx.date}</strong>.
            </p>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button className="btn btn-ghost" onClick={() => setShowDelete(false)} style={{ flex: 1 }}>Cancel</button>
              <button id="confirm-delete-detail-btn" className="btn btn-danger" onClick={handleDelete} style={{ flex: 1 }}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
