import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Shield, FileText, Pill, Calendar, Beaker, CheckCircle2, ChevronLeft } from 'lucide-react';

export default function SharedProfileScreen() {
  const { token } = useParams();
  const navigate = useNavigate();
  const { getSharedQRProfile } = useApp();
  const [profileData, setProfileData] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    const data = getSharedQRProfile(token);
    if (!data) {
      setError(true);
    } else {
      setProfileData(data);
    }
  }, [token, getSharedQRProfile]);

  if (error) {
    return (
      <div className="container center fade-in" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}>
        <Shield size={64} color="var(--danger)" style={{ marginBottom: 16 }} />
        <h2>Link Expired or Invalid</h2>
        <p style={{ marginTop: 10, color: 'var(--text-secondary)' }}>This secure medical link is no longer active.</p>
        <button className="btn btn-primary" onClick={() => navigate('/')} style={{ marginTop: 24 }}>
          Go to MedLocker
        </button>
      </div>
    );
  }

  if (!profileData) {
    return (
      <div className="center fade-in" style={{ minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <div className="loader"></div>
      </div>
    );
  }

  const { user, prescriptions, labReports } = profileData;

  // Medical Timeline
  const allRecords = [
    ...(prescriptions || []).map(p => ({ ...p, recordType: 'prescription' })),
    ...(labReports || []).map(l => ({ ...l, recordType: 'labReport' })),
  ].sort((a, b) => new Date(b.date) - new Date(a.date));

  return (
    <div className="fade-in" style={{ background: 'var(--bg)', minHeight: '100vh', paddingBottom: 40 }}>
      {/* Header */}
      <div style={{ background: 'var(--gradient-primary)', padding: '30px 20px 40px', color: 'white' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
          <Shield size={24} color="rgba(255,255,255,0.8)" />
          <span style={{ fontWeight: 600, fontFamily: "'Outfit', sans-serif" }}>Secure Shared Profile</span>
        </div>
        <h1 style={{ fontSize: '2rem', marginBottom: 6 }}>{user?.name}</h1>
        <div style={{ opacity: 0.9, fontSize: '0.9rem' }}>
          🆔 Health ID: {user?.healthId} • {user?.age} yrs • {user?.gender} {user?.bloodGroup && `• 🩸 ${user.bloodGroup}`}
        </div>
      </div>

      <div className="container" style={{ marginTop: '-20px' }}>
        
        {/* Timeline */}
        <div className="section">
          <h2 style={{ fontSize: '1.2rem', marginBottom: 16, color: 'var(--text-primary)' }}>Medical Timeline</h2>
          {allRecords.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 30 }}>
              No medical records available.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {allRecords.map(record => {
                if (record.recordType === 'prescription') {
                  const meds = record.medicines || [];
                  return (
                    <div key={record.id} className="card" style={{ borderLeft: '4px solid var(--primary)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                        <span className="rx-date" style={{ fontWeight: 600, color: 'var(--primary)' }}><Calendar size={12} style={{ display: 'inline', marginRight: 4 }} />{record.date}</span>
                        <span className="badge badge-primary">📋 Prescription</span>
                      </div>
                      <h3 style={{ fontSize: '1rem', marginBottom: 4 }}>{record.diagnosis || 'General Checkup'}</h3>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: 12 }}>Dr. {record.doctorName} • {record.hospital}</div>
                      
                      {/* Meds List */}
                      {meds.length > 0 && (
                        <div style={{ background: 'var(--surface-2)', padding: 10, borderRadius: 'var(--radius-md)' }}>
                          <div style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', marginBottom: 6, color: 'var(--text-muted)' }}>Medicines Prescribed</div>
                          {meds.map(m => (
                            <div key={m.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4, paddingBottom: 4, borderBottom: '1px solid var(--border-light)' }}>
                              <div>
                                <span style={{ fontWeight: 600, fontSize: '0.85rem' }}>{m.name}</span>
                                <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>{m.dosage} • {m.duration}</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                } else {
                  // Lab Report
                  const abnormal = record.tests.filter(t => t.status !== 'normal');
                  return (
                    <div key={record.id} className="card" style={{ borderLeft: '4px solid var(--info)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                        <span className="rx-date" style={{ fontWeight: 600, color: 'var(--info)' }}><Calendar size={12} style={{ display: 'inline', marginRight: 4 }} />{record.date}</span>
                        <span className="badge badge-info">🧪 {record.reportType}</span>
                      </div>
                      <h3 style={{ fontSize: '1rem', marginBottom: 4 }}>{record.labName}</h3>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: 12 }}>Dr. {record.doctorName}</div>
                      
                      {/* Test Highlights */}
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                        {record.tests.map(t => (
                          <span key={t.name} style={{ background: t.status === 'normal' ? 'var(--success-light)' : 'var(--warning-light)', color: t.status === 'normal' ? 'var(--success)' : 'var(--danger)', padding: '4px 8px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 600 }}>
                            {t.name}: {t.result} {t.status !== 'normal' && '⚠️'}
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                }
              })}
            </div>
          )}
        </div>
      </div>
      
      {/* Fixed bottom notice */}
      <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: 'var(--surface)', padding: 16, borderTop: '1px solid var(--border-light)', textAlign: 'center', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
        This page contains sensitive medical information shared securely via MedLocker AI.
      </div>
    </div>
  );
}
