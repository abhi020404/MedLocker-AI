import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';
import { Plus, Bell, BellOff, Trash2, Clock, X, Check } from 'lucide-react';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const TIMES = ['06:00', '07:00', '07:30', '08:00', '09:00', '10:00', '12:00', '14:00', '18:00', '20:00', '21:00', '22:00', '23:00'];

export default function MedicineTracker() {
  const { reminders, addReminder, updateReminder, deleteReminder, prescriptions } = useApp();
  const navigate = useNavigate();
  const [showAdd, setShowAdd] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState({
    medicineName: '',
    dosage: '1 tablet',
    times: ['08:00'],
    startDate: new Date().toISOString().split('T')[0],
    endDate: '',
    days: [...DAYS],
    enabled: true,
  });

  // All unique medicines from prescriptions
  const allMedNames = [...new Set(prescriptions.flatMap(p => p.medicines || []).map(m => m.name))];

  const handleSave = () => {
    if (!form.medicineName.trim()) return;
    addReminder(form);
    setShowAdd(false);
    setForm({ medicineName: '', dosage: '1 tablet', times: ['08:00'], startDate: new Date().toISOString().split('T')[0], endDate: '', days: [...DAYS], enabled: true });
  };

  const toggleDay = (day) => {
    setForm(prev => ({
      ...prev,
      days: prev.days.includes(day) ? prev.days.filter(d => d !== day) : [...prev.days, day],
    }));
  };

  const addTime = (time) => {
    if (!form.times.includes(time)) setForm(prev => ({ ...prev, times: [...prev.times, time].sort() }));
  };

  const removeTime = (time) => {
    setForm(prev => ({ ...prev, times: prev.times.filter(t => t !== time) }));
  };

  const activeCount = reminders.filter(r => r.enabled).length;
  const totalCount = reminders.length;

  return (
    <div className="container fade-in" style={{ paddingTop: '16px', paddingBottom: '32px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div>
          <h2 style={{ fontFamily: "'Outfit', sans-serif" }}>Medicine Tracker</h2>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{activeCount} active of {totalCount} reminders</p>
        </div>
        <button
          id="add-reminder-btn"
          className="btn btn-primary btn-sm"
          onClick={() => setShowAdd(true)}
        >
          <Plus size={16} /> Add
        </button>
      </div>

      {/* Stats Banner */}
      <div style={{ background: 'var(--gradient-primary)', borderRadius: 'var(--radius-lg)', padding: '16px', color: 'white', marginBottom: '20px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', textAlign: 'center' }}>
          <div><div style={{ fontSize: '1.6rem', fontWeight: 800 }}>{totalCount}</div><div style={{ fontSize: '0.72rem', opacity: 0.8 }}>Total</div></div>
          <div><div style={{ fontSize: '1.6rem', fontWeight: 800 }}>{activeCount}</div><div style={{ fontSize: '0.72rem', opacity: 0.8 }}>Active</div></div>
          <div><div style={{ fontSize: '1.6rem', fontWeight: 800 }}>{totalCount - activeCount}</div><div style={{ fontSize: '0.72rem', opacity: 0.8 }}>Paused</div></div>
        </div>
      </div>

      {/* Today's Schedule */}
      {reminders.length > 0 && (
        <div style={{ marginBottom: '20px' }}>
          <h3 style={{ fontFamily: "'Outfit', sans-serif", fontSize: '1rem', marginBottom: '12px' }}>⏰ Today's Schedule</h3>
          {reminders
            .filter(r => r.enabled)
            .sort((a, b) => (a.times[0] || '').localeCompare(b.times[0] || ''))
            .map(rem => (
              <div key={rem.id} className="reminder-card">
                <div className="reminder-time-badge">
                  <div>{rem.times[0] || '--'}</div>
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: '0.95rem', fontFamily: "'Outfit', sans-serif" }}>{rem.medicineName}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{rem.dosage} • {rem.times.join(', ')}</div>
                  {rem.endDate && <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Until {rem.endDate}</div>}
                </div>
                <label className="toggle-switch">
                  <input type="checkbox" checked={rem.enabled} onChange={e => updateReminder(rem.id, { enabled: e.target.checked })} />
                  <span className="toggle-slider" />
                </label>
              </div>
            ))}
        </div>
      )}

      {/* All Reminders */}
      <h3 style={{ fontFamily: "'Outfit', sans-serif", fontSize: '1rem', marginBottom: '12px' }}>💊 All Reminders</h3>
      {reminders.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">⏰</div>
          <div className="empty-title">No reminders set</div>
          <div className="empty-desc">Add medicine reminders to never miss a dose</div>
          <button className="btn btn-primary btn-sm" onClick={() => setShowAdd(true)} style={{ marginTop: '12px' }}>
            <Plus size={16} /> Set Reminder
          </button>
        </div>
      ) : (
        reminders.map(rem => (
          <div key={rem.id} className="card" style={{ marginBottom: '10px', display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
            <div style={{ background: rem.enabled ? 'var(--primary-bg)' : 'var(--surface-2)', color: rem.enabled ? 'var(--primary)' : 'var(--text-muted)', width: 44, height: 44, borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem', flexShrink: 0 }}>
              💊
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontFamily: "'Outfit', sans-serif", fontSize: '0.95rem', marginBottom: '4px', color: rem.enabled ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                {rem.medicineName}
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'flex', flexWrap: 'wrap', gap: '4px', marginBottom: '4px' }}>
                {rem.times.map(t => <span key={t} className="badge badge-muted">{t}</span>)}
              </div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                {rem.days.length === 7 ? 'Every day' : rem.days.join(', ')}
                {rem.endDate ? ` • until ${rem.endDate}` : ''}
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', alignItems: 'flex-end' }}>
              <label className="toggle-switch">
                <input type="checkbox" checked={rem.enabled} onChange={e => updateReminder(rem.id, { enabled: e.target.checked })} />
                <span className="toggle-slider" />
              </label>
              <button
                onClick={() => setDeleteTarget(rem)}
                id={`delete-rem-${rem.id}`}
                style={{ color: 'var(--danger)', opacity: 0.7, fontSize: '12px', display: 'flex', alignItems: 'center', gap: '4px', padding: '2px' }}
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))
      )}

      {/* Quick Add from Prescriptions */}
      {allMedNames.length > 0 && (
        <div style={{ marginTop: '20px' }}>
          <h3 style={{ fontFamily: "'Outfit', sans-serif", fontSize: '0.9rem', marginBottom: '10px', color: 'var(--text-muted)' }}>⚡ Quick Add from Your Prescriptions</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {allMedNames.slice(0, 8).map(name => {
              const alreadySet = reminders.some(r => r.medicineName === name);
              return (
                <button
                  key={name}
                  className="chip"
                  onClick={() => { if (!alreadySet) { setForm(prev => ({ ...prev, medicineName: name })); setShowAdd(true); } }}
                  style={{ opacity: alreadySet ? 0.5 : 1, cursor: alreadySet ? 'not-allowed' : 'pointer' }}
                >
                  {alreadySet ? <Check size={12} /> : <Plus size={12} />} {name.split(' ')[0]}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Add Reminder Modal */}
      {showAdd && (
        <div className="modal-backdrop" onClick={() => setShowAdd(false)}>
          <div className="modal-sheet" onClick={e => e.stopPropagation()}>
            <div className="modal-handle" />
            <div className="modal-title">⏰ Add Medicine Reminder</div>

            <div className="form-group">
              <label className="form-label">Medicine Name *</label>
              <input className="form-control" placeholder="e.g. Paracetamol 500mg" value={form.medicineName} onChange={e => setForm(prev => ({ ...prev, medicineName: e.target.value }))} id="reminder-name-input" />
              {allMedNames.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '8px' }}>
                  {allMedNames.slice(0, 5).map(name => (
                    <button key={name} className="chip" style={{ fontSize: '0.72rem', padding: '4px 10px' }} onClick={() => setForm(prev => ({ ...prev, medicineName: name }))}>
                      {name.split(' ')[0]}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">Dosage</label>
              <input className="form-control" placeholder="e.g. 1 tablet, 5ml" value={form.dosage} onChange={e => setForm(prev => ({ ...prev, dosage: e.target.value }))} />
            </div>

            <div className="form-group">
              <label className="form-label">Reminder Times</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '8px' }}>
                {form.times.map(t => (
                  <span key={t} style={{ background: 'var(--primary-bg)', color: 'var(--primary-dark)', padding: '4px 10px', borderRadius: 'var(--radius-full)', fontSize: '0.8rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px' }}>
                    {t}
                    <button onClick={() => removeTime(t)} style={{ color: 'var(--primary)', fontSize: '1rem', lineHeight: 1 }}>×</button>
                  </span>
                ))}
              </div>
              <select className="form-control" onChange={e => { if (e.target.value) addTime(e.target.value); e.target.value = ''; }} defaultValue="">
                <option value="">+ Add a time</option>
                {TIMES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Days</label>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {DAYS.map(day => (
                  <button
                    key={day}
                    onClick={() => toggleDay(day)}
                    style={{ padding: '5px 10px', borderRadius: 'var(--radius-sm)', border: '1.5px solid', borderColor: form.days.includes(day) ? 'var(--primary)' : 'var(--border)', background: form.days.includes(day) ? 'var(--primary-bg)' : 'var(--surface)', color: form.days.includes(day) ? 'var(--primary)' : 'var(--text-muted)', fontWeight: 600, fontSize: '0.75rem', cursor: 'pointer', transition: 'all 0.2s' }}
                  >
                    {day}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div className="form-group">
                <label className="form-label">Start Date</label>
                <input type="date" className="form-control" value={form.startDate} onChange={e => setForm(prev => ({ ...prev, startDate: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">End Date (optional)</label>
                <input type="date" className="form-control" value={form.endDate} onChange={e => setForm(prev => ({ ...prev, endDate: e.target.value }))} />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
              <button className="btn btn-ghost" onClick={() => setShowAdd(false)} style={{ flex: 1 }}><X size={16} /> Cancel</button>
              <button id="save-reminder-btn" className="btn btn-primary" onClick={handleSave} style={{ flex: 2 }} disabled={!form.medicineName.trim()}>
                <Bell size={16} /> Set Reminder
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {deleteTarget && (
        <div className="modal-backdrop center" onClick={() => setDeleteTarget(null)}>
          <div className="modal-card" onClick={e => e.stopPropagation()}>
            <h3 style={{ fontFamily: "'Outfit', sans-serif", marginBottom: '10px', textAlign: 'center' }}>Delete Reminder?</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', textAlign: 'center', marginBottom: '20px' }}>
              Remove reminder for <strong>{deleteTarget.medicineName}</strong>?
            </p>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button className="btn btn-ghost" onClick={() => setDeleteTarget(null)} style={{ flex: 1 }}>Cancel</button>
              <button id="confirm-delete-rem-btn" className="btn btn-danger" onClick={() => { deleteReminder(deleteTarget.id); setDeleteTarget(null); }} style={{ flex: 1 }}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
