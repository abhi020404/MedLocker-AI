import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Shield, Eye, EyeOff, Mail, Lock, ArrowRight, Loader } from 'lucide-react';

const DEMO_CARDS = [
  { name: 'Rahul Sharma', email: 'rahul@example.com', password: 'demo123', id: 'MED-USER-000345' },
  { name: 'Priya Verma', email: 'priya@example.com', password: 'demo456', id: 'MED-USER-000128' },
];

export default function LoginScreen() {
  const navigate = useNavigate();
  const { login, loginWithGoogle, addToast } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const errs = {};
    if (!email.trim()) errs.email = 'Email or phone is required';
    if (!password) errs.password = 'Password is required';
    if (password && password.length < 6) errs.password = 'Password must be at least 6 characters';
    return errs;
  };

  const handleLogin = async (e) => {
    e?.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});
    setLoading(true);
    await new Promise(r => setTimeout(r, 800)); // Simulate async
    const result = login(email, password);
    setLoading(false);
    if (result.success) {
      navigate('/home', { replace: true });
    } else {
      setErrors({ form: result.error });
    }
  };

  const handleDemoLogin = (card) => {
    setEmail(card.email);
    setPassword(card.password);
    setTimeout(() => {
      const result = login(card.email, card.password);
      if (result.success) navigate('/home', { replace: true });
    }, 100);
  };

  const handleGoogle = () => {
    const result = loginWithGoogle();
    if (result.success) navigate('/home', { replace: true });
  };

  return (
    <div className="auth-screen fade-in">
      <div className="auth-header-bg">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', marginBottom: '12px' }}>
          <div style={{ background: 'rgba(255,255,255,0.2)', borderRadius: '12px', padding: '10px' }}>
            <Shield size={28} />
          </div>
          <h1 style={{ fontFamily: "'Outfit', sans-serif", fontSize: '1.8rem', fontWeight: 800 }}>MedLocker AI</h1>
        </div>
        <p style={{ opacity: 0.85, fontSize: '0.9rem' }}>Sign in to access your health records securely</p>
      </div>

      <div className="auth-card">
        {/* Demo cards */}
        <div style={{ marginBottom: '20px' }}>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, marginBottom: '8px', textAlign: 'center' }}>
            ⚡ Quick Demo Login
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            {DEMO_CARDS.map(card => (
              <button
                key={card.email}
                id={`demo-${card.email.split('@')[0]}-btn`}
                onClick={() => handleDemoLogin(card)}
                style={{ background: 'var(--primary-bg)', border: '1.5px solid var(--primary-mid)', borderRadius: '10px', padding: '10px 8px', cursor: 'pointer', textAlign: 'left', transition: 'all 0.2s' }}
                className="card-hoverable"
              >
                <div style={{ fontSize: '1.2rem', marginBottom: '4px' }}>
                  {card.name.includes('Priya') ? '👩' : '👨'}
                </div>
                <div style={{ fontWeight: 700, fontSize: '0.8rem', color: 'var(--text-primary)', fontFamily: "'Outfit', sans-serif" }}>{card.name}</div>
                <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>{card.id}</div>
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
          <div className="hr" style={{ flex: 1, margin: 0 }} />
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 500 }}>or sign in manually</span>
          <div className="hr" style={{ flex: 1, margin: 0 }} />
        </div>

        <form onSubmit={handleLogin}>
          {errors.form && (
            <div style={{ background: 'var(--danger-light)', color: 'var(--danger)', padding: '10px 14px', borderRadius: '10px', fontSize: '0.85rem', marginBottom: '16px', border: '1px solid #ffcdd2' }}>
              ⚠️ {errors.form}
            </div>
          )}

          <div className="form-group">
            <label className="form-label" htmlFor="login-email">Email or Phone</label>
            <div className="input-group has-left-icon">
              <span className="input-icon input-icon-left"><Mail size={16} /></span>
              <input
                id="login-email"
                type="text"
                className={`form-control ${errors.email ? 'border-danger' : ''}`}
                placeholder="rahul@example.com or 9876543210"
                value={email}
                onChange={e => setEmail(e.target.value)}
                autoComplete="email"
                style={errors.email ? { borderColor: 'var(--danger)' } : {}}
              />
            </div>
            {errors.email && <div className="form-error">⚠ {errors.email}</div>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="login-password">Password</label>
            <div className="input-group">
              <input
                id="login-password"
                type={showPass ? 'text' : 'password'}
                className={`form-control ${errors.password ? 'border-danger' : ''}`}
                placeholder="Enter password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                autoComplete="current-password"
                style={errors.password ? { borderColor: 'var(--danger)' } : {}}
              />
              <span className="input-icon" onClick={() => setShowPass(!showPass)}>
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </span>
            </div>
            {errors.password && <div className="form-error">⚠ {errors.password}</div>}
            <div style={{ textAlign: 'right', marginTop: '6px' }}>
              <button type="button" style={{ fontSize: '0.8rem', color: 'var(--primary)', fontWeight: 600 }}>
                Forgot Password?
              </button>
            </div>
          </div>

          <button id="login-submit-btn" type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading}>
            {loading ? <Loader size={18} className="spin" /> : <><ArrowRight size={18} /> Sign In Securely</>}
          </button>
        </form>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: '16px 0' }}>
          <div className="hr" style={{ flex: 1, margin: 0 }} />
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>or</span>
          <div className="hr" style={{ flex: 1, margin: 0 }} />
        </div>

        <button
          id="login-google-btn"
          className="btn btn-secondary btn-full"
          onClick={handleGoogle}
          style={{ gap: '10px' }}
        >
          <span style={{ fontSize: '1.1rem' }}>🇬</span>
          Continue with Google
        </button>

        <p style={{ textAlign: 'center', marginTop: '20px', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
          New to MedLocker AI?{' '}
          <button id="go-to-register-btn" onClick={() => navigate('/register')} style={{ color: 'var(--primary)', fontWeight: 700 }}>
            Create Account
          </button>
        </p>

        <p style={{ textAlign: 'center', marginTop: '12px', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
          🔒 AES-256 encrypted • JWT secured • GDPR compliant
        </p>
      </div>
    </div>
  );
}
