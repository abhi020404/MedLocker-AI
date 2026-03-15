import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Scan, FileText, FlaskConical, BarChart2, Pill, Plus, ChevronRight } from 'lucide-react';
import { t } from '../i18n';

export default function HomeScreen() {
  const navigate = useNavigate();
  const { user, prescriptions, labReports, reminders, language } = useApp();
  const recentRx = prescriptions.slice(0, 3);
  const recentLr = labReports.slice(0, 2);
  const activeReminders = reminders.filter(r => r.enabled);
  const allMeds = prescriptions.flatMap(p => p.medicines || []);
  const uniqueDoctors = [...new Set(prescriptions.map(p => p.doctorName).filter(Boolean))];

  const QUICK_ACTIONS = [
    { icon: Scan,         label: t(language, 'scan_rx'),      desc: t(language, 'scan_desc'),         path: '/scan',        color: '#0097a7', bg: '#e0f7fa', emoji: '📷' },
    { icon: FileText,     label: t(language, 'my_records'),   desc: t(language, 'my_records_desc'),   path: '/records',     color: '#7c4dff', bg: '#ede7f6', emoji: '📋' },
    { icon: FlaskConical, label: t(language, 'lab_reports'),  desc: t(language, 'lab_reports_desc'),  path: '/lab-reports', color: '#0288d1', bg: '#e1f5fe', emoji: '🧪' },
    { icon: BarChart2,    label: t(language, 'insights'),     desc: t(language, 'insights_desc'),     path: '/insights',    color: '#388e3c', bg: '#e8f5e9', emoji: '📊' },
  ];

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return t(language, 'greeting_morning');
    if (h < 17) return t(language, 'greeting_afternoon');
    return t(language, 'greeting_evening');
  };

  return (
    <div className="fade-in">
      {/* Hero */}
      <div className="hero">
        <div className="hero-greeting">{greeting()},</div>
        <div className="hero-name">{user?.name?.split(' ')[0] || 'User'} 👋</div>
        <div className="hero-health-id">🆔 {user?.healthId}</div>
        <div className="hero-stats">
          <div className="hero-stat">
            <div className="hero-stat-val">{prescriptions.length}</div>
            <div className="hero-stat-lbl">{t(language, 'prescriptions')}</div>
          </div>
          <div className="hero-stat">
            <div className="hero-stat-val">{allMeds.length}</div>
            <div className="hero-stat-lbl">{t(language, 'medicines')}</div>
          </div>
          <div className="hero-stat">
            <div className="hero-stat-val">{uniqueDoctors.length}</div>
            <div className="hero-stat-lbl">{t(language, 'doctors')}</div>
          </div>
        </div>
      </div>

      <div className="container" style={{ paddingTop: '20px' }}>
        {/* Active Reminder Banner */}
        {activeReminders.length > 0 && (
          <div
            style={{ background: 'linear-gradient(135deg, #fff3e0, #ffe0b2)', border: '1.5px solid #ffcc80', borderRadius: 'var(--radius-lg)', padding: '14px 16px', marginBottom: '20px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '12px' }}
            onClick={() => navigate('/medicines')}
          >
            <div style={{ fontSize: '1.6rem' }}>⏰</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: '0.9rem', fontFamily: "'Outfit', sans-serif", color: '#bf360c' }}>
                {t(language, 'reminders_active')}
              </div>
              <div style={{ fontSize: '0.78rem', color: '#8d6e63' }}>
                {activeReminders.length} {t(language, 'reminders_manage')}
              </div>
            </div>
            <ChevronRight size={18} color="#bf360c" />
          </div>
        )}

        {/* Quick Actions */}
        <div className="section">
          <div className="section-header">
            <span className="section-title">{t(language, 'quick_actions')}</span>
          </div>
          <div className="quick-actions">
            {QUICK_ACTIONS.map(action => {
              const Icon = action.icon;
              return (
                <div
                  key={action.path}
                  id={`quick-action-${action.label.toLowerCase().replace(/\s+/g, '-')}`}
                  className="action-card card-hoverable"
                  onClick={() => navigate(action.path)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={e => e.key === 'Enter' && navigate(action.path)}
                >
                  <div className="action-icon" style={{ background: action.bg, color: action.color }}>
                    <span style={{ fontSize: '1.4rem' }}>{action.emoji}</span>
                  </div>
                  <div>
                    <div className="action-title">{action.label}</div>
                    <div className="action-desc">{action.desc}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Lab Reports */}
        {recentLr.length > 0 && (
          <div className="section">
            <div className="section-header">
              <span className="section-title">🧪 {t(language, 'recent_lab')}</span>
              <span className="section-link" onClick={() => navigate('/lab-reports')}>{t(language, 'view_all')}</span>
            </div>
            {recentLr.map(lr => {
              const abnormal = lr.tests.filter(te => te.status !== 'normal').length;
              return (
                <div key={lr.id} className="lab-card" onClick={() => navigate(`/lab/${lr.id}`)}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.95rem', fontFamily: "'Outfit', sans-serif" }}>{lr.reportType}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{lr.labName} • {lr.date}</div>
                    </div>
                    <span className={`badge ${abnormal > 0 ? 'badge-warning' : 'badge-success'}`}>
                      {abnormal > 0 ? `${abnormal} ${t(language, 'abnormal')}` : t(language, 'all_normal')}
                    </span>
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {lr.tests.slice(0, 3).map(te => (
                      <span key={te.name} style={{ fontSize: '0.72rem', padding: '2px 8px', borderRadius: 'var(--radius-full)', background: te.status === 'normal' ? 'var(--success-light)' : 'var(--warning-light)', color: te.status === 'normal' ? '#00802a' : '#bf360c', fontWeight: 600 }}>
                        {te.name}: {te.result} {te.unit}
                      </span>
                    ))}
                    {lr.tests.length > 3 && <span className="badge badge-muted">+{lr.tests.length - 3} more</span>}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Recent Prescriptions */}
        <div className="section">
          <div className="section-header">
            <span className="section-title">📋 {t(language, 'recent_prescriptions')}</span>
            <span className="section-link" onClick={() => navigate('/records')}>{t(language, 'view_all')}</span>
          </div>

          {recentRx.length === 0 ? (
            <div className="empty-state" style={{ padding: '32px 16px' }}>
              <div className="empty-icon">📋</div>
              <div className="empty-title">{t(language, 'no_prescriptions')}</div>
              <div className="empty-desc">{t(language, 'no_prescriptions_desc')}</div>
              <button className="btn btn-primary btn-sm" onClick={() => navigate('/scan')} style={{ marginTop: '12px' }}>
                <Plus size={16} /> {t(language, 'scan_now')}
              </button>
            </div>
          ) : (
            recentRx.map(rx => (
              <div key={rx.id} className="rx-card" onClick={() => navigate(`/records/${rx.id}`)}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                  <div>
                    <div className="rx-date">{rx.date}</div>
                    <div className="rx-doctor">{rx.doctorName}</div>
                    <div className="rx-hospital">{rx.hospital}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div className="rx-med-count"><Pill size={12} /> {rx.medicines?.length || 0} {t(language, 'medicines').toLowerCase()}</div>
                    {rx.confidence && (
                      <div style={{ fontSize: '0.7rem', color: 'var(--success)', marginTop: '4px', fontWeight: 600 }}>
                        ✅ {rx.confidence}% OCR
                      </div>
                    )}
                  </div>
                </div>
                <div className="rx-tags">
                  {(rx.tags || rx.symptoms?.slice(0, 3) || []).map(tag => (
                    <span key={tag} className="rx-tag">{tag}</span>
                  ))}
                  {rx.pages > 1 && <span className="badge badge-info" style={{ fontSize: '0.68rem' }}>📄 {rx.pages} pages</span>}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Medicine Tracker Shortcut */}
        <div
          className="card"
          style={{ cursor: 'pointer', background: 'linear-gradient(135deg, var(--primary-bg), var(--primary-mid))', border: '1.5px solid var(--primary)', marginBottom: '20px' }}
          onClick={() => navigate('/medicines')}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{ fontSize: '2rem' }}>💊</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontFamily: "'Outfit', sans-serif", color: 'var(--primary-dark)' }}>
                {t(language, 'med_tracker')}
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                {t(language, 'med_tracker_desc')}
              </div>
            </div>
            <ChevronRight size={18} color="var(--primary)" />
          </div>
        </div>
      </div>
    </div>
  );
}
