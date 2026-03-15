import { useNavigate, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Shield, Moon, Sun, Bell } from 'lucide-react';

export default function Header() {
  const { user, theme, toggleTheme } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  const getPageTitle = () => {
    const path = location.pathname;
    if (path === '/home') return null;
    if (path === '/scan') return 'Scan Document';
    if (path === '/records') return 'My Records';
    if (path.startsWith('/records/')) return 'Prescription Detail';
    if (path.startsWith('/lab/')) return 'Lab Report Detail';
    if (path === '/insights') return 'Health Insights';
    if (path === '/chat') return 'MedBot AI';
    if (path === '/profile') return 'My Profile';
    if (path === '/medicines') return 'Medicine Tracker';
    return 'MedLocker AI';
  };

  const title = getPageTitle();

  return (
    <header className="app-header">
      <div className="header-logo" onClick={() => navigate('/home')} style={{ cursor: 'pointer' }}>
        <div className="logo-icon">
          <Shield size={18} />
        </div>
        {!title ? (
          <span className="logo-text">Med<span>Locker</span></span>
        ) : (
          <span style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: '1rem', color: 'var(--text-primary)' }}>{title}</span>
        )}
      </div>

      <div className="header-actions">
        {user?.healthId && (
          <div className="health-id-badge" title={user.healthId}>
            🆔 {user.healthId}
          </div>
        )}
        <button className="icon-btn" onClick={toggleTheme} title="Toggle theme" id="theme-toggle-btn">
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
        </button>
        <button className="icon-btn" title="Notifications" id="notifications-btn">
          <Bell size={16} />
        </button>
      </div>
    </header>
  );
}
