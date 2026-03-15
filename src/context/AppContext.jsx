import { createContext, useContext, useState, useEffect, useCallback } from 'react';

const AppContext = createContext(null);

// Utility: Generate Health ID
function generateHealthId() {
  const num = Math.floor(Math.random() * 999999).toString().padStart(6, '0');
  return `MED-USER-${num}`;
}

// Utility: Generate ID
function genId(prefix = 'ID') {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

// DEMO DATA
const DEMO_USERS = [
  {
    id: 'u1',
    name: 'Rahul Sharma',
    email: 'rahul@example.com',
    phone: '9876543210',
    age: 35,
    password: 'demo123',
    healthId: 'MED-USER-000345',
    gender: 'Male',
    bloodGroup: 'O+',
    language: 'en',
    joinDate: '2024-01-15',
    avatar: null,
    darkMode: false,
    notificationsEnabled: true,
  },
  {
    id: 'u2',
    name: 'Priya Verma',
    email: 'priya@example.com',
    phone: '9123456789',
    age: 28,
    password: 'demo456',
    healthId: 'MED-USER-000128',
    gender: 'Female',
    bloodGroup: 'B+',
    language: 'en',
    joinDate: '2024-03-20',
    avatar: null,
    darkMode: false,
    notificationsEnabled: true,
  },
];

const DEMO_PRESCRIPTIONS = [
  {
    id: 'rx1',
    userId: 'u1',
    patientName: 'Rahul Sharma',
    age: 35,
    doctorName: 'Dr. Anjali Mehta',
    hospital: 'Apollo Hospital, Mumbai',
    date: '2025-12-10',
    symptoms: ['fever', 'headache', 'body ache'],
    diagnosis: 'Viral Fever',
    medicines: [
      { id: 'm1', name: 'Paracetamol 500mg', dosage: '1-0-1', duration: '5 days', notes: 'After food', timing: ['08:00', '20:00'], reminder: true },
      { id: 'm2', name: 'Cetirizine 10mg', dosage: '0-0-1', duration: '5 days', notes: 'At night', timing: ['22:00'], reminder: true },
      { id: 'm3', name: 'Pantoprazole 40mg', dosage: '1-0-0', duration: '7 days', notes: 'Before breakfast', timing: ['07:30'], reminder: false },
    ],
    rawText: 'Patient: Rahul Sharma, Age: 35\nDiagnosis: Viral Fever\nRx:\n1. Paracetamol 500mg - 1-0-1 x 5 days\n2. Cetirizine 10mg - 0-0-1 x 5 days\n3. Pantoprazole 40mg - 1-0-0 x 7 days',
    imageUrl: null,
    confidence: 97,
    pages: 1,
    shared: false,
    type: 'prescription',
    tags: ['Fever', 'Headache'],
  },
  {
    id: 'rx2',
    userId: 'u1',
    patientName: 'Rahul Sharma',
    age: 35,
    doctorName: 'Dr. Ramesh Gupta',
    hospital: 'Fortis Healthcare, Delhi',
    date: '2025-11-22',
    symptoms: ['sneezing', 'runny nose', 'skin rash'],
    diagnosis: 'Seasonal Allergy',
    medicines: [
      { id: 'm4', name: 'Loratadine 10mg', dosage: '1-0-0', duration: '10 days', notes: 'Morning with water', timing: ['09:00'], reminder: true },
      { id: 'm5', name: 'Montelukast 10mg', dosage: '0-0-1', duration: '10 days', notes: 'At bedtime', timing: ['21:00'], reminder: true },
      { id: 'm6', name: 'Calamine Lotion', dosage: 'Apply twice daily', duration: '7 days', notes: 'On affected areas', timing: [], reminder: false },
    ],
    rawText: 'Patient: Rahul Sharma\nDiagnosis: Seasonal Allergy\nRx:\n1. Loratadine 10mg - 1-0-0 x 10 days\n2. Montelukast 10mg - 0-0-1 x 10 days\n3. Calamine Lotion - Apply twice daily',
    imageUrl: null,
    confidence: 95,
    pages: 1,
    shared: false,
    type: 'prescription',
    tags: ['Allergy', 'Skin'],
  },
  {
    id: 'rx3',
    userId: 'u1',
    patientName: 'Rahul Sharma',
    age: 35,
    doctorName: 'Dr. Sanjay Patel',
    hospital: 'Kokilaben Hospital, Mumbai',
    date: '2025-10-05',
    symptoms: ['nausea', 'vomiting', 'stomach pain', 'diarrhea'],
    diagnosis: 'Gastroenteritis',
    medicines: [
      { id: 'm7', name: 'Ondansetron 4mg', dosage: '1-1-1', duration: '3 days', notes: 'Before meals', timing: ['08:00', '14:00', '20:00'], reminder: true },
      { id: 'm8', name: 'ORS Sachets', dosage: 'As needed', duration: '3 days', notes: '1 sachet per glass of water', timing: [], reminder: false },
      { id: 'm9', name: 'Rifaximin 200mg', dosage: '1-1-1', duration: '5 days', notes: 'After food', timing: ['09:00', '14:00', '21:00'], reminder: true },
    ],
    rawText: 'Patient: Rahul Sharma\nDiagnosis: Gastroenteritis\nRx:\n1. Ondansetron 4mg - 1-1-1 x 3 days\n2. ORS Sachets - As needed x 3 days\n3. Rifaximin 200mg - 1-1-1 x 5 days',
    imageUrl: null,
    confidence: 96,
    pages: 2,
    shared: true,
    type: 'prescription',
    tags: ['Stomach', 'Nausea'],
  },
  {
    id: 'rx4',
    userId: 'u1',
    patientName: 'Rahul Sharma',
    age: 35,
    doctorName: 'Dr. Priya Nair',
    hospital: 'Nanavati Hospital, Mumbai',
    date: '2025-09-18',
    symptoms: ['high BP', 'dizziness', 'chest discomfort'],
    diagnosis: 'Hypertension Stage 1',
    medicines: [
      { id: 'm10', name: 'Amlodipine 5mg', dosage: '1-0-0', duration: '30 days', notes: 'Morning with breakfast', timing: ['08:00'], reminder: true },
      { id: 'm11', name: 'Telmisartan 40mg', dosage: '1-0-0', duration: '30 days', notes: 'Morning empty stomach', timing: ['07:00'], reminder: true },
      { id: 'm12', name: 'Aspirin 75mg', dosage: '1-0-0', duration: '30 days', notes: 'After breakfast', timing: ['09:00'], reminder: true },
    ],
    rawText: 'Patient: Rahul Sharma\nDiagnosis: Hypertension Stage 1\nBP: 150/95 mmHg\nRx:\n1. Amlodipine 5mg - 1-0-0 x 30 days\n2. Telmisartan 40mg - 1-0-0 x 30 days\n3. Aspirin 75mg - 1-0-0 x 30 days',
    imageUrl: null,
    confidence: 98,
    pages: 1,
    shared: false,
    type: 'prescription',
    tags: ['BP', 'Heart'],
  },
];

const DEMO_LAB_REPORTS = [
  {
    id: 'lr1',
    userId: 'u1',
    patientName: 'Rahul Sharma',
    date: '2025-12-08',
    reportType: 'Blood Test',
    labName: 'SRL Diagnostics',
    doctorName: 'Dr. Anjali Mehta',
    tests: [
      { name: 'Haemoglobin', result: '13.5', unit: 'g/dL', normalRange: '13.0-17.0', status: 'normal' },
      { name: 'WBC Count', result: '11.2', unit: 'k/uL', normalRange: '4.5-11.0', status: 'high' },
      { name: 'Platelet Count', result: '2.1', unit: 'L/uL', normalRange: '1.5-4.0', status: 'normal' },
      { name: 'ESR', result: '28', unit: 'mm/hr', normalRange: '0-20', status: 'high' },
    ],
    fileUrl: null,
    pages: 2,
    confirmed: true,
    type: 'labReport',
    confidence: 94,
    tags: ['Blood', 'CBC'],
  },
  {
    id: 'lr2',
    userId: 'u1',
    patientName: 'Rahul Sharma',
    date: '2025-11-20',
    reportType: 'Lipid Profile',
    labName: 'Dr. Lal PathLabs',
    doctorName: 'Dr. Priya Nair',
    tests: [
      { name: 'Total Cholesterol', result: '210', unit: 'mg/dL', normalRange: '<200', status: 'high' },
      { name: 'HDL Cholesterol', result: '45', unit: 'mg/dL', normalRange: '>40', status: 'normal' },
      { name: 'LDL Cholesterol', result: '135', unit: 'mg/dL', normalRange: '<130', status: 'high' },
      { name: 'Triglycerides', result: '165', unit: 'mg/dL', normalRange: '<150', status: 'high' },
    ],
    fileUrl: null,
    pages: 1,
    confirmed: true,
    type: 'labReport',
    confidence: 96,
    tags: ['Lipid', 'Cholesterol'],
  },
  {
    id: 'lr3',
    userId: 'u1',
    patientName: 'Rahul Sharma',
    date: '2025-10-01',
    reportType: 'Blood Sugar',
    labName: 'Thyrocare',
    doctorName: 'Dr. Sanjay Patel',
    tests: [
      { name: 'Fasting Glucose', result: '95', unit: 'mg/dL', normalRange: '70-100', status: 'normal' },
      { name: 'Post-Prandial Glucose', result: '138', unit: 'mg/dL', normalRange: '<140', status: 'normal' },
      { name: 'HbA1c', result: '5.8', unit: '%', normalRange: '<5.7', status: 'high' },
    ],
    fileUrl: null,
    pages: 1,
    confirmed: true,
    type: 'labReport',
    confidence: 97,
    tags: ['Sugar', 'Diabetes'],
  },
];

const DEMO_REMINDERS = [
  { id: 'rem1', userId: 'u1', medicineName: 'Amlodipine 5mg', dosage: '1 tablet', times: ['08:00'], startDate: '2025-09-18', endDate: '2026-01-18', enabled: true, days: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'] },
  { id: 'rem2', userId: 'u1', medicineName: 'Telmisartan 40mg', dosage: '1 tablet', times: ['07:00'], startDate: '2025-09-18', endDate: '2026-01-18', enabled: true, days: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'] },
  { id: 'rem3', userId: 'u1', medicineName: 'Aspirin 75mg', dosage: '1 tablet', times: ['09:00'], startDate: '2025-09-18', endDate: '2026-01-18', enabled: false, days: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'] },
];

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [users, setUsers] = useState(DEMO_USERS);
  const [theme, setTheme] = useState('light');
  const [prescriptions, setPrescriptions] = useState(DEMO_PRESCRIPTIONS);
  const [labReports, setLabReports] = useState(DEMO_LAB_REPORTS);
  const [reminders, setReminders] = useState(DEMO_REMINDERS);
  const [toasts, setToasts] = useState([]);
  const [chatbotOpen, setChatbotOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [pendingUploads, setPendingUploads] = useState([]);
  const [language, setLanguage] = useState('en');
  const [activeReminders, setActiveReminders] = useState([]);
  const [sharedRecords, setSharedRecords] = useState([]);

  // Persist to localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem('medlocker_session');
      if (saved) {
        const session = JSON.parse(saved);
        const foundUser = [...DEMO_USERS, ...JSON.parse(localStorage.getItem('medlocker_reg_users') || '[]')].find(u => u.id === session.userId);
        if (foundUser) {
          setUser(foundUser);
          setLanguage(foundUser.language || 'en');
        }
      }
      const savedPx = localStorage.getItem('medlocker_prescriptions');
      if (savedPx) setPrescriptions(JSON.parse(savedPx));
      const savedLr = localStorage.getItem('medlocker_labreports');
      if (savedLr) setLabReports(JSON.parse(savedLr));
      const savedRem = localStorage.getItem('medlocker_reminders');
      if (savedRem) setReminders(JSON.parse(savedRem));
      const savedTheme = localStorage.getItem('medlocker_theme');
      if (savedTheme) setTheme(savedTheme);
    } catch (e) {
      console.error('Error loading from storage:', e);
    }
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('medlocker_theme', theme);
  }, [theme]);

  useEffect(() => {
    const handler = () => {
      const online = navigator.onLine;
      setIsOnline(online);
      if (online && pendingUploads.length > 0) {
        addToast('Back online! Syncing pending records...', 'success');
        setPendingUploads([]);
      }
    };
    window.addEventListener('online', handler);
    window.addEventListener('offline', handler);
    return () => { window.removeEventListener('online', handler); window.removeEventListener('offline', handler); };
  }, [pendingUploads]);

  // Toast system
  const addToast = useCallback((message, type = 'info', duration = 3500) => {
    const id = genId('toast');
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), duration);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  // Auth
  const login = useCallback((emailOrPhone, password) => {
    const allUsers = [...DEMO_USERS, ...JSON.parse(localStorage.getItem('medlocker_reg_users') || '[]')];
    const found = allUsers.find(u => (u.email === emailOrPhone || u.phone === emailOrPhone) && u.password === password);
    if (found) {
      setUser(found);
      setLanguage(found.language || 'en');
      localStorage.setItem('medlocker_session', JSON.stringify({ userId: found.id }));
      // Load user-specific data
      const px = localStorage.getItem(`medlocker_px_${found.id}`);
      if (px) setPrescriptions([...DEMO_PRESCRIPTIONS.filter(p => p.userId === found.id), ...JSON.parse(px)]);
      addToast(`Welcome back, ${found.name}! 👋`, 'success');
      return { success: true, user: found };
    }
    return { success: false, error: 'Invalid credentials. Please check your email/phone and password.' };
  }, [addToast]);

  const loginWithGoogle = useCallback(() => {
    // Simulate Google OAuth
    const mockUser = DEMO_USERS[0];
    setUser(mockUser);
    localStorage.setItem('medlocker_session', JSON.stringify({ userId: mockUser.id }));
    addToast(`Welcome, ${mockUser.name}! Signed in with Google.`, 'success');
    return { success: true, user: mockUser };
  }, [addToast]);

  const register = useCallback((data) => {
    const allUsers = [...DEMO_USERS, ...JSON.parse(localStorage.getItem('medlocker_reg_users') || '[]')];
    if (allUsers.find(u => u.email === data.email)) {
      return { success: false, error: 'Email already registered.' };
    }
    const newUser = {
      id: genId('u'),
      ...data,
      healthId: generateHealthId(),
      joinDate: new Date().toISOString().split('T')[0],
      avatar: null,
      darkMode: false,
      notificationsEnabled: true,
    };
    const regUsers = JSON.parse(localStorage.getItem('medlocker_reg_users') || '[]');
    regUsers.push(newUser);
    localStorage.setItem('medlocker_reg_users', JSON.stringify(regUsers));
    setUser(newUser);
    setLanguage(newUser.language || 'en');
    localStorage.setItem('medlocker_session', JSON.stringify({ userId: newUser.id }));
    addToast(`Welcome to MedLocker AI, ${newUser.name}! 🎉`, 'success');
    return { success: true, user: newUser };
  }, [addToast]);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem('medlocker_session');
    addToast('Signed out successfully.', 'info');
  }, [addToast]);

  const updateUser = useCallback((updates) => {
    setUser(prev => {
      if (!prev) return prev;
      const updated = { ...prev, ...updates };
      localStorage.setItem('medlocker_session', JSON.stringify({ userId: updated.id }));
      return updated;
    });
    addToast('Profile updated successfully.', 'success');
  }, [addToast]);

  // Prescriptions
  const addPrescription = useCallback((data) => {
    const newRx = { id: genId('rx'), userId: user?.id, ...data, type: 'prescription' };
    setPrescriptions(prev => {
      const updated = [newRx, ...prev];
      localStorage.setItem('medlocker_prescriptions', JSON.stringify(updated));
      return updated;
    });
    if (!isOnline) setPendingUploads(prev => [...prev, newRx.id]);
    addToast('Prescription saved successfully! ✅', 'success');
    return newRx;
  }, [user, isOnline, addToast]);

  const deletePrescription = useCallback((id) => {
    setPrescriptions(prev => {
      const updated = prev.filter(p => p.id !== id);
      localStorage.setItem('medlocker_prescriptions', JSON.stringify(updated));
      return updated;
    });
    addToast('Prescription deleted.', 'info');
  }, [addToast]);

  // Lab Reports
  const addLabReport = useCallback((data) => {
    const newLr = { id: genId('lr'), userId: user?.id, ...data, type: 'labReport' };
    setLabReports(prev => {
      const updated = [newLr, ...prev];
      localStorage.setItem('medlocker_labreports', JSON.stringify(updated));
      return updated;
    });
    if (!isOnline) setPendingUploads(prev => [...prev, newLr.id]);
    addToast('Lab report saved successfully! ✅', 'success');
    return newLr;
  }, [user, isOnline, addToast]);

  const deleteLabReport = useCallback((id) => {
    setLabReports(prev => {
      const updated = prev.filter(r => r.id !== id);
      localStorage.setItem('medlocker_labreports', JSON.stringify(updated));
      return updated;
    });
    addToast('Lab report deleted.', 'info');
  }, [addToast]);

  // Reminders
  const addReminder = useCallback((data) => {
    const newRem = { id: genId('rem'), userId: user?.id, ...data };
    setReminders(prev => {
      const updated = [newRem, ...prev];
      localStorage.setItem('medlocker_reminders', JSON.stringify(updated));
      return updated;
    });
    addToast('Reminder set! 🔔', 'success');
    return newRem;
  }, [user, addToast]);

  const updateReminder = useCallback((id, updates) => {
    setReminders(prev => {
      const updated = prev.map(r => r.id === id ? { ...r, ...updates } : r);
      localStorage.setItem('medlocker_reminders', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const deleteReminder = useCallback((id) => {
    setReminders(prev => {
      const updated = prev.filter(r => r.id !== id);
      localStorage.setItem('medlocker_reminders', JSON.stringify(updated));
      return updated;
    });
    addToast('Reminder removed.', 'info');
  }, [addToast]);

  // Share records
  const shareRecord = useCallback(async (recordId, type, recipientEmail) => {
    const record = { id: genId('share'), userId: user?.id, recordId, type, recipientEmail, sharedDate: new Date().toISOString(), status: 'sent' };
    setSharedRecords(prev => [...prev, record]);
    const text = `Shared your ${type === 'prescription' ? 'prescription' : 'lab report'} via MedLocker AI (Health ID: ${user?.healthId})`;
    if (navigator.share) {
      try { await navigator.share({ title: 'MedLocker AI Record', text, url: window.location.href }); } catch (e) { /* user cancelled */ }
    } else {
      await navigator.clipboard.writeText(text);
      addToast('Share link copied to clipboard!', 'success');
    }
    return record;
  }, [user, addToast]);

  // Share full profile via QR
  const generateQRShareToken = useCallback(() => {
    const token = genId('tok');
    const shareData = {
      token,
      userId: user?.id,
      expiresAt: Date.now() + 24 * 60 * 60 * 1000, // 24 hours
      user: user,
      prescriptions: prescriptions.filter(p => p.userId === user?.id),
      labReports: labReports.filter(r => r.userId === user?.id),
    };
    const existing = JSON.parse(localStorage.getItem('medlocker_shared_profiles') || '{}');
    existing[token] = shareData;
    localStorage.setItem('medlocker_shared_profiles', JSON.stringify(existing));
    addToast('Share link generated!', 'success');
    return token;
  }, [user, prescriptions, labReports, addToast]);

  const getSharedQRProfile = useCallback((token) => {
    const existing = JSON.parse(localStorage.getItem('medlocker_shared_profiles') || '{}');
    const data = existing[token];
    if (!data) return null;
    if (Date.now() > data.expiresAt) return null;
    return data;
  }, []);

  // OCR simulation with realistic pipeline
  const processOCR = useCallback(async (imageData, onProgress) => {
    const steps = [
      { label: 'Preprocessing image...', key: 'preprocess', duration: 600 },
      { label: 'Noise reduction & grayscale...', key: 'grayscale', duration: 700 },
      { label: 'Skew correction...', key: 'skew', duration: 500 },
      { label: 'Adaptive thresholding...', key: 'threshold', duration: 600 },
      { label: 'Running OCR engine...', key: 'ocr', duration: 1200 },
      { label: 'NLP parsing...', key: 'nlp', duration: 900 },
      { label: 'Extracting structured data...', key: 'structure', duration: 700 },
    ];

    for (let i = 0; i < steps.length; i++) {
      onProgress && onProgress({ step: i, total: steps.length, label: steps[i].label, key: steps[i].key });
      await new Promise(r => setTimeout(r, steps[i].duration));
    }

    // Realistic random extraction
    const templates = [
      {
        patientName: 'Rahul Sharma', age: 35,
        doctorName: 'Dr. Meera Singh', hospital: 'City Hospital',
        symptoms: ['fever', 'headache'], diagnosis: 'Viral Fever',
        medicines: [
          { id: genId('m'), name: 'Paracetamol 500mg', dosage: '1-0-1', duration: '5 days', notes: 'After food', timing: ['08:00', '20:00'], reminder: true },
          { id: genId('m'), name: 'Crocin 650mg', dosage: '0-0-1', duration: '3 days', notes: 'At bedtime', timing: ['22:00'], reminder: false },
        ],
        confidence: 95 + Math.floor(Math.random() * 4),
      },
      {
        patientName: 'Patient', age: 30,
        doctorName: 'Dr. Kumar', hospital: 'General Hospital',
        symptoms: ['cough', 'cold'], diagnosis: 'Upper Respiratory Infection',
        medicines: [
          { id: genId('m'), name: 'Amoxicillin 500mg', dosage: '1-1-1', duration: '7 days', notes: 'After food', timing: ['09:00', '14:00', '21:00'], reminder: true },
          { id: genId('m'), name: 'Benadryl Syrup', dosage: '10ml - 0-0-1', duration: '5 days', notes: 'Night', timing: ['21:00'], reminder: false },
        ],
        confidence: 93 + Math.floor(Math.random() * 5),
      },
    ];
    return templates[Math.floor(Math.random() * templates.length)];
  }, []);

  // Chatbot AI responses
  const getChatbotResponse = useCallback((query) => {
    const q = query.toLowerCase();
    const userPx = prescriptions.filter(p => p.userId === user?.id && p.type === 'prescription');
    const userLr = labReports.filter(r => r.userId === user?.id && r.type === 'labReport');
    const lastRx = userPx[0];
    const lastLr = userLr[0];
    const allMeds = userPx.flatMap(p => p.medicines || []);
    const uniqueDoctors = [...new Set(userPx.map(p => p.doctorName))];

    if (q.includes('prescription') || q.includes('rx')) {
      if (q.includes('last') || q.includes('recent')) {
        if (!lastRx) return '📋 No prescriptions found. Scan your first prescription using the scan button!';
        return `📋 **Last Prescription**\n**Date:** ${lastRx.date}\n**Doctor:** ${lastRx.doctorName}\n**Diagnosis:** ${lastRx.diagnosis}\n**Medicines:** ${(lastRx.medicines || []).map(m => m.name).join(', ')}`;
      }
      return `📋 You have **${userPx.length}** prescription${userPx.length !== 1 ? 's' : ''} saved. Would you like to see the latest one?`;
    }

    if (q.includes('medicine') || q.includes('med') || q.includes('tablet') || q.includes('drug')) {
      if (!allMeds.length) return '💊 No medicines found yet. Scan a prescription to extract medicines.';
      const medNames = [...new Set(allMeds.map(m => m.name))].slice(0, 5);
      return `💊 **Your Medicines:**\n${medNames.map((m, i) => `${i + 1}. ${m}`).join('\n')}\n\nYou have **${allMeds.length}** medicine entries across all prescriptions.`;
    }

    if (q.includes('lab') || q.includes('report') || q.includes('blood') || q.includes('test')) {
      if (!lastLr) return '🧪 No lab reports found. Upload your first lab report!';
      const abnormal = lastLr.tests.filter(t => t.status !== 'normal');
      return `🧪 **Latest Lab Report**\n**Date:** ${lastLr.date}\n**Type:** ${lastLr.reportType}\n**Lab:** ${lastLr.labName}\n${abnormal.length ? `⚠️ **${abnormal.length} abnormal** result${abnormal.length > 1 ? 's' : ''}: ${abnormal.map(t => t.name).join(', ')}` : '✅ All results within normal range!'}`;
    }

    if (q.includes('reminder') || q.includes('alarm') || q.includes('schedule')) {
      const userRem = reminders.filter(r => r.userId === user?.id && r.enabled);
      if (!userRem.length) return '⏰ No active reminders. Set medicine reminders from the Records section!';
      return `⏰ **Active Reminders:**\n${userRem.map(r => `• ${r.medicineName} at ${r.times.join(', ')}`).join('\n')}`;
    }

    if (q.includes('doctor') || q.includes('dr.')) {
      if (!uniqueDoctors.length) return '👨‍⚕️ No doctor info found yet.';
      return `👨‍⚕️ **Your Doctors:**\n${uniqueDoctors.map((d, i) => `${i + 1}. ${d}`).join('\n')}`;
    }

    if (q.includes('fever') || q.includes('temperature')) {
      return '🌡️ For fever management:\n• Paracetamol 500-650mg every 6-8 hours\n• Stay hydrated, rest well\n• Consult a doctor if temperature exceeds 103°F\n\n*This is general health info, not a substitute for medical advice.*';
    }

    if (q.includes('bp') || q.includes('blood pressure') || q.includes('hypertension')) {
      const bpRx = userPx.find(p => p.tags?.includes('BP'));
      if (bpRx) return `💊 Found a prescription for **${bpRx.diagnosis}** from ${bpRx.date}. Medicines: ${bpRx.medicines.map(m => m.name).join(', ')}.`;
      return '❤️ To manage blood pressure:\n• Reduce salt intake\n• Exercise regularly\n• Monitor BP daily\n• Take prescribed medication consistently\n\n*Visit your doctor for personalized advice.*';
    }

    if (q.includes('hello') || q.includes('hi') || q.includes('hey') || q.includes('namaste')) {
      return `🌟 Hello, ${user?.name?.split(' ')[0] || 'there'}! I'm Dr. Medie, your AI health companion.\n\nI can help you with:\n• View your prescriptions & medicines\n• Check lab report results\n• Manage medicine reminders\n• General health guidance\n\nWhat can I help you with today?`;
    }

    if (q.includes('health id') || q.includes('healthid')) {
      return `🆔 Your **Health ID** is: **${user?.healthId}**\n\nThis unique identifier helps securely identify your medical records. Keep it safe!`;
    }

    if (q.includes('summary') || q.includes('overview')) {
      return `📊 **Health Summary for ${user?.name}:**\n• Prescriptions: ${userPx.length}\n• Lab Reports: ${userLr.length}\n• Active Reminders: ${reminders.filter(r => r.userId === user?.id && r.enabled).length}\n• Doctors consulted: ${uniqueDoctors.length}`;
    }

    return `🤔 I didn't quite understand that. I can help with:\n• **Prescriptions** – "Show my prescriptions"\n• **Medicines** – "What medicines am I taking?"\n• **Lab Reports** – "Show my last blood test"\n• **Reminders** – "Check my reminders"\n• **Health Info** – Ask about symptoms/medicines\n\nTry asking one of those! 😊`;
  }, [prescriptions, labReports, reminders, user]);

  const toggleTheme = useCallback(() => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  }, []);

  // User's filtered data
  const userPrescriptions = prescriptions.filter(p => !user || p.userId === user.id);
  const userLabReports = labReports.filter(r => !user || r.userId === user.id);
  const userReminders = reminders.filter(r => !user || r.userId === user.id);

  const value = {
    // Auth
    user, login, loginWithGoogle, register, logout, updateUser,
    // Theme
    theme, toggleTheme,
    // Records
    prescriptions: userPrescriptions, addPrescription, deletePrescription,
    labReports: userLabReports, addLabReport, deleteLabReport,
    reminders: userReminders, addReminder, updateReminder, deleteReminder,
    sharedRecords, shareRecord,
    // Toasts
    toasts, addToast, removeToast,
    // Chatbot
    chatbotOpen, setChatbotOpen, getChatbotResponse,
    // Network
    isOnline, pendingUploads,
    // Language
    language, setLanguage,
    // OCR
    processOCR,
    // Utils
    generateHealthId, genId,
    // QR Share
    generateQRShareToken, getSharedQRProfile,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
