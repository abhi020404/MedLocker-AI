import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';
import {
  Moon, Sun, Globe, Bell, Lock, Shield, Star, HelpCircle, FileText,
  LogOut, ChevronRight, Pill, Camera, Edit3, User, QrCode
} from 'lucide-react';

export default function ProfileScreen() {
  const { user, logout, toggleTheme, theme, language, setLanguage, prescriptions, labReports, reminders, updateUser, generateQRShareToken } = useApp();
  const navigate = useNavigate();
  const [showLogout, setShowLogout] = useState(false);
  const [showLangPicker, setShowLangPicker] = useState(false);
  const [showQRModal, setShowQRModal] = useState(false);
  const [qrToken, setQrToken] = useState(null);
  const [notificationsOn, setNotificationsOn] = useState(user?.notificationsEnabled ?? true);

  const handleLogout = () => {
    logout();
    navigate('/', { replace: true });
  };

  const initials = user?.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || 'U';
  const allMeds = prescriptions.flatMap(p => p.medicines || []);
  const activeDocs = [...new Set(prescriptions.map(p => p.doctorName).filter(Boolean))].length;

  const SETTINGS = [
    {
      section: '⚙️ Preferences',
      items: [
        {
          icon: theme === 'dark' ? Sun : Moon,
          label: theme === 'dark' ? 'Light Mode' : 'Dark Mode',
          desc: 'Toggle app theme',
          action: toggleTheme,
          id: 'theme-setting-btn',
        },
        {
          icon: Globe,
          label: 'Language',
          desc: language === 'hi' ? 'हिंदी (Hindi)' : 'English',
          action: () => setShowLangPicker(true),
          id: 'language-setting-btn',
        },
        {
          icon: Bell,
          label: 'Notifications',
          desc: notificationsOn ? 'Medicine reminders ON' : 'Reminders OFF',
          isToggle: true,
          value: notificationsOn,
          onChange: setNotificationsOn,
          id: 'notifications-setting-btn',
        },
      ],
    },
    {
      section: '🔒 Security',
      items: [
        {
          icon: Lock,
          label: 'Change Password',
          desc: 'Update your password',
          action: () => {},
          id: 'change-pass-btn',
        },
        {
          icon: Shield,
          label: 'Privacy Controls',
          desc: 'Manage data & permissions',
          action: () => {},
          id: 'privacy-btn',
        },
      ],
    },
    {
      section: '📱 App',
      items: [
        {
          icon: Star,
          label: 'Rate MedLocker AI',
          desc: 'Help us improve!',
          action: () => {},
          id: 'rate-app-btn',
        },
        {
          icon: HelpCircle,
          label: 'Help & Support',
          desc: 'FAQs & contact',
          action: () => {},
          id: 'help-btn',
        },
        {
          icon: FileText,
          label: 'Terms & Privacy',
          desc: 'GDPR + DPDP compliant',
          action: () => {},
          id: 'terms-btn',
        },
      ],
    },
  ];

  return (
    <div className="fade-in container" style={{ paddingTop: '20px', paddingBottom: '32px' }}>
      {/* Avatar Section */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '20px 0 30px' }}>
        <div style={{ position: 'relative', marginBottom: '16px' }}>
          <div style={{ width: 88, height: 88, borderRadius: '50%', background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', fontWeight: 800, color: 'white', fontFamily: "'Outfit', sans-serif", border: '3px solid var(--primary-mid)', boxShadow: 'var(--shadow-md)' }}>
            {initials}
          </div>
          <button style={{ position: 'absolute', bottom: 0, right: 0, background: 'var(--primary)', color: 'white', width: 28, height: 28, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid white', cursor: 'pointer' }}>
            <Camera size={12} />
          </button>
        </div>
        <h2 style={{ fontFamily: "'Outfit', sans-serif", fontSize: '1.4rem', fontWeight: 800 }}>{user?.name}</h2>
        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '8px' }}>{user?.email} • {user?.phone}</div>
        <div style={{ background: 'var(--primary-bg)', border: '1px solid var(--primary-mid)', borderRadius: 'var(--radius-full)', padding: '4px 14px', fontSize: '0.8rem', fontWeight: 700, color: 'var(--primary-dark)', fontFamily: "'Outfit', sans-serif" }}>
          🆔 {user?.healthId}
        </div>
        <div style={{ display: 'flex', gap: '8px', marginTop: '10px', flexWrap: 'wrap', justifyContent: 'center' }}>
          {user?.bloodGroup && <span className="badge badge-muted">🩸 {user.bloodGroup}</span>}
          {user?.gender && <span className="badge badge-muted">👤 {user.gender}</span>}
          {user?.age && <span className="badge badge-muted">🎂 {user.age} yrs</span>}
        </div>
        <button
          className="btn btn-primary btn-sm"
          style={{ marginTop: '16px', borderRadius: 'var(--radius-full)' }}
          onClick={() => {
            const token = generateQRShareToken();
            setQrToken(token);
            setShowQRModal(true);
          }}
        >
          <QrCode size={16} /> Share via QR Code
        </button>
      </div>

      {/* Mini Stats */}
      <div className="grid-3" style={{ marginBottom: '20px' }}>
        {[
          { label: 'Prescriptions', value: prescriptions.length, icon: '📋' },
          { label: 'Medicines', value: allMeds.length, icon: '💊' },
          { label: 'Doctors', value: activeDocs, icon: '👨‍⚕️' },
        ].map(s => (
          <div key={s.label} style={{ background: 'var(--surface)', borderRadius: 'var(--radius-lg)', padding: '12px 8px', textAlign: 'center', border: '1px solid var(--border-light)', boxShadow: 'var(--shadow-card)' }}>
            <div style={{ fontSize: '1.4rem', marginBottom: '4px' }}>{s.icon}</div>
            <div style={{ fontWeight: 800, fontFamily: "'Outfit', sans-serif", fontSize: '1.2rem', color: 'var(--primary)' }}>{s.value}</div>
            <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Settings */}
      {SETTINGS.map(section => (
        <div key={section.section} style={{ marginBottom: '20px' }}>
          <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: '8px', fontFamily: "'Outfit', sans-serif" }}>
            {section.section}
          </div>
          <div className="card" style={{ padding: '4px 0' }}>
            {section.items.map((item, i) => {
              const Icon = item.icon;
              return (
                <div key={item.label}>
                  <div
                    id={item.id}
                    className="list-item"
                    onClick={item.action}
                    style={{ cursor: item.isToggle ? 'default' : 'pointer' }}
                  >
                    <div className="list-item-icon" style={{ background: 'var(--primary-bg)', color: 'var(--primary)' }}>
                      <Icon size={18} />
                    </div>
                    <div className="list-item-content">
                      <div className="list-item-title">{item.label}</div>
                      <div className="list-item-desc">{item.desc}</div>
                    </div>
                    {item.isToggle ? (
                      <label className="toggle-switch" onClick={e => e.stopPropagation()}>
                        <input type="checkbox" checked={item.value} onChange={e => item.onChange(e.target.checked)} />
                        <span className="toggle-slider" />
                      </label>
                    ) : (
                      <ChevronRight size={16} color="var(--text-muted)" />
                    )}
                  </div>
                  {i < section.items.length - 1 && <div className="list-divider" />}
                </div>
              );
            })}
          </div>
        </div>
      ))}

      {/* Audit / Join Info */}
      <div className="card" style={{ background: 'var(--surface-2)', marginBottom: '20px', fontSize: '0.78rem', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '4px' }}>
        <span>📅 Member since: {user?.joinDate || '--'}</span>
        <span>🔑 Health ID: {user?.healthId}</span>
        <span>🔒 AES-256 encrypted • JWT API • GDPR/DPDP compliant</span>
      </div>

      {/* Logout */}
      <button
        id="logout-btn"
        className="btn btn-full"
        onClick={() => setShowLogout(true)}
        style={{ background: 'var(--danger-light)', color: 'var(--danger)', border: '1.5px solid var(--danger)', borderRadius: 'var(--radius-lg)', padding: '14px', fontFamily: "'Outfit', sans-serif", fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
      >
        <LogOut size={18} /> Sign Out
      </button>

      {/* Language Picker */}
      {showLangPicker && (
        <div className="modal-backdrop" onClick={() => setShowLangPicker(false)}>
          <div className="modal-sheet" onClick={e => e.stopPropagation()} style={{ maxHeight: '40vh' }}>
            <div className="modal-handle" />
            <div className="modal-title">Choose Language</div>
            {[{ code: 'en', label: '🇬🇧 English' }, { code: 'hi', label: '🇮🇳 हिंदी (Hindi)' }].map(lang => (
              <div key={lang.code} className="list-item" onClick={() => { setLanguage(lang.code); setShowLangPicker(false); }} style={{ background: language === lang.code ? 'var(--primary-bg)' : 'transparent', borderRadius: 'var(--radius-md)' }}>
                <div style={{ flex: 1, fontWeight: 600 }}>{lang.label}</div>
                {language === lang.code && <span style={{ color: 'var(--primary)' }}>✓</span>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Logout Modal */}
      {showLogout && (
        <div className="modal-backdrop center" onClick={() => setShowLogout(false)}>
          <div className="modal-card" onClick={e => e.stopPropagation()}>
            <div style={{ textAlign: 'center', marginBottom: '20px' }}>
              <div style={{ fontSize: '3rem', marginBottom: '12px' }}>👋</div>
              <h3 style={{ fontFamily: "'Outfit', sans-serif", marginBottom: '8px' }}>Sign Out?</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Your health records will remain safely stored.</p>
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button className="btn btn-ghost" onClick={() => setShowLogout(false)} style={{ flex: 1 }}>Cancel</button>
              <button id="confirm-logout-btn" className="btn btn-danger" onClick={handleLogout} style={{ flex: 1 }}>Sign Out</button>
            </div>
          </div>
        </div>
      )}

      {/* QR Code Modal */}
      {showQRModal && qrToken && (
        <div className="modal-backdrop center" onClick={() => setShowQRModal(false)}>
          <div className="modal-card" onClick={e => e.stopPropagation()} style={{ textAlign: 'center' }}>
            <h3 style={{ fontFamily: "'Outfit', sans-serif", fontSize: '1.4rem', marginBottom: '8px' }}>
              Share via QR Code
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '24px' }}>
              Doctor can scan this code to instantly view your health profile and records.
            </p>
            <div style={{ background: 'white', padding: '16px', borderRadius: 'var(--radius-lg)', display: 'inline-block', marginBottom: '20px', boxShadow: 'var(--shadow-md)' }}>
              <img src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(window.location.origin + '/share/' + qrToken)}`} alt="Share QR Code" width="200" height="200" style={{ display: 'block' }} />
            </div>
            <p style={{ fontSize: '0.8rem', color: 'var(--warning)', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
              ⚠️ Link expires in 24 hours
            </p>
            <button className="btn btn-ghost btn-full" onClick={() => setShowQRModal(false)} style={{ marginTop: '16px' }}>
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
