import { useNavigate, useLocation } from 'react-router-dom';
import { Home, FileText, ScanLine, FlaskConical, User } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { t } from '../i18n';

export default function BottomNav() {
  const navigate = useNavigate();
  const location = useLocation();
  const { language } = useApp();

  // Navbar

  const NAV_ITEMS = [
    { path: '/home',        icon: Home,         labelKey: 'nav_home',    id: 'nav-home' },
    { path: '/records',     icon: FileText,      labelKey: 'nav_records', id: 'nav-records' },
    { path: '/scan',        icon: ScanLine,      labelKey: 'nav_scan',    id: 'nav-scan',  isFab: true },
    { path: '/lab-reports', icon: FlaskConical,  labelKey: 'nav_lab',     id: 'nav-lab' },
    { path: '/profile',     icon: User,          labelKey: 'nav_profile', id: 'nav-profile' },
  ];

  return (
    <nav className="bottom-nav" role="navigation" aria-label="Main navigation">
      {NAV_ITEMS.map(item => {
        const isActive =
          location.pathname === item.path ||
          (item.path === '/records' && location.pathname.startsWith('/records')) ||
          (item.path === '/lab-reports' && location.pathname.startsWith('/lab'));
        const Icon = item.icon;

        if (item.isFab) {
          return (
            <div key={item.path} className="nav-item" style={{ flex: '0 0 auto' }}>
              <button
                id={item.id}
                className="nav-fab"
                onClick={() => navigate(item.path)}
                aria-label="Scan document"
                title="Scan prescription or lab report"
              >
                <Icon size={22} />
              </button>
            </div>
          );
        }

        return (
          <button
            key={item.path}
            id={item.id}
            className={`nav-item ${isActive ? 'active' : ''}`}
            onClick={() => navigate(item.path)}
            aria-label={t(language, item.labelKey)}
            aria-current={isActive ? 'page' : undefined}
          >
            <Icon size={20} />
            <span className="nav-label">{t(language, item.labelKey)}</span>
          </button>
        );
      })}
    </nav>
  );
}
