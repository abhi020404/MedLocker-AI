import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Shield, Scan, TestTube, Bell, Brain } from 'lucide-react';

const FEATURES = [
  { icon: Scan, text: 'Scan & digitize prescriptions' },
  { icon: TestTube, text: 'Manage lab reports' },
  { icon: Bell, text: 'Smart medicine reminders' },
  { icon: Brain, text: 'AI-powered chatbot support' },
];

export default function SplashScreen() {
  const navigate = useNavigate();
  const { user } = useApp();

  useEffect(() => {
    if (user) navigate('/home', { replace: true });
  }, [user, navigate]);

  return (
    <div className="splash-screen">
      {/* Background circles */}
      <div style={{ position: 'absolute', top: '-80px', right: '-80px', width: 300, height: 300, borderRadius: '50%', background: 'rgba(255,255,255,0.06)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: '-60px', left: '-60px', width: 220, height: 220, borderRadius: '50%', background: 'rgba(255,255,255,0.05)', pointerEvents: 'none' }} />

      <div className="float" style={{ marginBottom: '24px' }}>
        <div style={{ width: 100, height: 100, background: 'rgba(255,255,255,0.18)', borderRadius: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto', border: '2px solid rgba(255,255,255,0.3)', backdropFilter: 'blur(12px)' }}>
          <Shield size={52} />
        </div>
      </div>

      <h1 style={{ fontFamily: "'Outfit', sans-serif", fontSize: '2.4rem', fontWeight: 800, marginBottom: '8px', letterSpacing: '-0.5px' }}>
        MedLocker AI
      </h1>
      <p style={{ opacity: 0.85, fontSize: '1rem', marginBottom: '40px', maxWidth: '280px', lineHeight: 1.6 }}>
        Your complete AI-powered health companion for prescriptions, lab reports & medicine tracking
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '40px', alignSelf: 'stretch' }}>
        {FEATURES.map(({ icon: Icon, text }) => (
          <div key={text} style={{ display: 'flex', alignItems: 'center', gap: '14px', background: 'rgba(255,255,255,0.12)', padding: '12px 16px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.2)', textAlign: 'left' }}>
            <div style={{ background: 'rgba(255,255,255,0.2)', borderRadius: '10px', padding: '8px', flexShrink: 0 }}>
              <Icon size={20} />
            </div>
            <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>{text}</span>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', width: '100%' }}>
        <button
          id="splash-get-started-btn"
          className="btn btn-full"
          onClick={() => navigate('/register')}
          style={{ background: 'white', color: 'var(--primary-dark)', fontSize: '1.05rem', padding: '16px', borderRadius: '14px' }}
        >
          🚀 Get Started – It's Free
        </button>
        <button
          id="splash-login-btn"
          className="btn btn-full"
          onClick={() => navigate('/login')}
          style={{ background: 'rgba(255,255,255,0.15)', color: 'white', border: '2px solid rgba(255,255,255,0.4)', fontSize: '1rem', padding: '14px', borderRadius: '14px' }}
        >
          Already have an account? Login
        </button>
      </div>

      <p style={{ marginTop: '24px', opacity: 0.6, fontSize: '0.75rem' }}>
        🔒 Your health data is encrypted & private. GDPR + DPDP compliant.
      </p>
    </div>
  );
}
