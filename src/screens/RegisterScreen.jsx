import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Shield, Eye, EyeOff, User, Mail, Phone, ChevronRight, ChevronLeft, Loader, CheckCircle } from 'lucide-react';

export default function RegisterScreen() {
  const navigate = useNavigate();
  const { register } = useApp();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState({
    name: '', email: '', phone: '', age: '', gender: 'Male', bloodGroup: '',
    language: 'en', password: '', confirm: '',
  });

  const update = (k, v) => setForm(prev => ({ ...prev, [k]: v }));

  const validateStep1 = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Full name is required';
    if (!form.email.trim() || !form.email.includes('@')) errs.email = 'Valid email is required';
    if (!form.phone.trim() || form.phone.length < 10) errs.phone = 'Valid 10-digit phone is required';
    if (!form.age || form.age < 1 || form.age > 120) errs.age = 'Valid age is required';
    return errs;
  };

  const validateStep2 = () => {
    const errs = {};
    if (!form.password || form.password.length < 6) errs.password = 'At least 6 characters required';
    if (form.password !== form.confirm) errs.confirm = 'Passwords do not match';
    return errs;
  };

  const goNext = () => {
    const errs = validateStep1();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});
    setStep(2);
  };

  const handleRegister = async (e) => {
    e?.preventDefault();
    const errs = validateStep2();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});
    setLoading(true);
    await new Promise(r => setTimeout(r, 1000));
    const result = register({ name: form.name, email: form.email, phone: form.phone, age: parseInt(form.age), gender: form.gender, bloodGroup: form.bloodGroup, language: form.language, password: form.password });
    setLoading(false);
    if (result.success) {
      setSuccess(true);
      setTimeout(() => navigate('/home', { replace: true }), 2000);
    } else {
      setErrors({ form: result.error });
    }
  };

  if (success) {
    return (
      <div className="auth-screen" style={{ alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '40px 24px' }}>
        <div style={{ animation: 'scaleIn 0.4s cubic-bezier(0.34,1.56,0.64,1)' }}>
          <div style={{ width: 100, height: 100, borderRadius: '50%', background: 'var(--success-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px', border: '3px solid var(--success)' }}>
            <CheckCircle size={52} color="var(--success)" />
          </div>
          <h2 style={{ fontFamily: "'Outfit', sans-serif", fontSize: '1.8rem', fontWeight: 800, color: 'var(--success)', marginBottom: '8px' }}>Account Created!</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '16px' }}>Your MedLocker AI account is ready.</p>
          <div className="badge badge-primary" style={{ fontSize: '0.9rem', padding: '8px 18px', margin: '0 auto' }}>
            🆔 Health ID Generated
          </div>
          <p style={{ marginTop: '24px', color: 'var(--text-muted)', fontSize: '0.85rem' }}>Redirecting to your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-screen fade-in">
      <div className="auth-header-bg">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', marginBottom: '8px' }}>
          <Shield size={28} />
          <h1 style={{ fontFamily: "'Outfit', sans-serif", fontSize: '1.6rem', fontWeight: 800 }}>Create Account</h1>
        </div>
        <p style={{ opacity: 0.85, fontSize: '0.9rem' }}>Step {step} of 2 – {step === 1 ? 'Personal Details' : 'Set Password'}</p>
        {/* Progress */}
        <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', marginTop: '16px' }}>
          {[1, 2].map(s => (
            <div key={s} style={{ height: '4px', flex: 1, maxWidth: '80px', borderRadius: '2px', background: step >= s ? 'white' : 'rgba(255,255,255,0.3)', transition: 'all 0.3s' }} />
          ))}
        </div>
      </div>

      <div className="auth-card">
        {errors.form && (
          <div style={{ background: 'var(--danger-light)', color: 'var(--danger)', padding: '10px 14px', borderRadius: '10px', fontSize: '0.85rem', marginBottom: '16px', border: '1px solid #ffcdd2' }}>
            ⚠️ {errors.form}
          </div>
        )}

        {step === 1 && (
          <form onSubmit={e => { e.preventDefault(); goNext(); }}>
            <div className="form-group">
              <label className="form-label" htmlFor="reg-name">Full Name *</label>
              <div className="input-group has-left-icon">
                <span className="input-icon input-icon-left"><User size={16} /></span>
                <input id="reg-name" type="text" className="form-control" placeholder="Rahul Sharma" value={form.name} onChange={e => update('name', e.target.value)} style={errors.name ? { borderColor: 'var(--danger)' } : {}} />
              </div>
              {errors.name && <div className="form-error">⚠ {errors.name}</div>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-email">Email Address *</label>
              <div className="input-group has-left-icon">
                <span className="input-icon input-icon-left"><Mail size={16} /></span>
                <input id="reg-email" type="email" className="form-control" placeholder="rahul@example.com" value={form.email} onChange={e => update('email', e.target.value)} style={errors.email ? { borderColor: 'var(--danger)' } : {}} />
              </div>
              {errors.email && <div className="form-error">⚠ {errors.email}</div>}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="reg-phone">Phone *</label>
                <div className="input-group has-left-icon">
                  <span className="input-icon input-icon-left"><Phone size={16} /></span>
                  <input id="reg-phone" type="tel" className="form-control" placeholder="9876543210" value={form.phone} onChange={e => update('phone', e.target.value)} style={errors.phone ? { borderColor: 'var(--danger)' } : {}} />
                </div>
                {errors.phone && <div className="form-error">⚠ {errors.phone}</div>}
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="reg-age">Age *</label>
                <input id="reg-age" type="number" className="form-control" placeholder="35" min="1" max="120" value={form.age} onChange={e => update('age', e.target.value)} style={errors.age ? { borderColor: 'var(--danger)' } : {}} />
                {errors.age && <div className="form-error">⚠ {errors.age}</div>}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="reg-gender">Gender</label>
                <select id="reg-gender" className="form-control" value={form.gender} onChange={e => update('gender', e.target.value)}>
                  <option>Male</option><option>Female</option><option>Other</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="reg-blood">Blood Group</label>
                <select id="reg-blood" className="form-control" value={form.bloodGroup} onChange={e => update('bloodGroup', e.target.value)}>
                  <option value="">Select</option>
                  {['A+','A-','B+','B-','O+','O-','AB+','AB-'].map(b => <option key={b}>{b}</option>)}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-lang">Preferred Language</label>
              <select id="reg-lang" className="form-control" value={form.language} onChange={e => update('language', e.target.value)}>
                <option value="en">English</option>
                <option value="hi">हिंदी (Hindi)</option>
              </select>
            </div>

            <button id="reg-next-btn" type="submit" className="btn btn-primary btn-full btn-lg">
              Continue <ChevronRight size={18} />
            </button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleRegister}>
            <div style={{ background: 'var(--primary-bg)', border: '1px solid var(--primary-mid)', borderRadius: '12px', padding: '12px 16px', marginBottom: '20px' }}>
              <p style={{ fontSize: '0.82rem', color: 'var(--primary-dark)', fontWeight: 600, marginBottom: '4px' }}>👤 {form.name}</p>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{form.email} • {form.phone}</p>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-pass">Create Password *</label>
              <div className="input-group">
                <input
                  id="reg-pass"
                  type={showPass ? 'text' : 'password'}
                  className="form-control"
                  placeholder="Minimum 6 characters"
                  value={form.password}
                  onChange={e => update('password', e.target.value)}
                  style={errors.password ? { borderColor: 'var(--danger)' } : {}}
                />
                <span className="input-icon" onClick={() => setShowPass(!showPass)}>
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </span>
              </div>
              {errors.password && <div className="form-error">⚠ {errors.password}</div>}
              <div className="form-hint">
                Strength: {form.password.length < 6 ? '⚠️ Weak' : form.password.length < 10 ? '🟡 Medium' : '✅ Strong'}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-confirm">Confirm Password *</label>
              <img style={{ display: 'none' }} alt="" />
              <div className="input-group">
                <input
                  id="reg-confirm"
                  type="password"
                  className="form-control"
                  placeholder="Re-enter password"
                  value={form.confirm}
                  onChange={e => update('confirm', e.target.value)}
                  style={errors.confirm ? { borderColor: 'var(--danger)' } : {}}
                />
              </div>
              {errors.confirm && <div className="form-error">⚠ {errors.confirm}</div>}
            </div>

            <div style={{ background: 'var(--surface-2)', borderRadius: '10px', padding: '12px', marginBottom: '20px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              ✅ Your Health ID will be auto-generated upon registration<br/>
              🔒 Password secured with AES-256 encryption
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setStep(1)} style={{ padding: '12px 20px' }}>
                <ChevronLeft size={18} />
              </button>
              <button id="reg-submit-btn" type="submit" className="btn btn-primary" style={{ flex: 1, padding: '12px' }} disabled={loading}>
                {loading ? <Loader size={18} className="spin" /> : '🎉 Create Account'}
              </button>
            </div>
          </form>
        )}

        <p style={{ textAlign: 'center', marginTop: '20px', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
          Already registered?{' '}
          <button id="go-to-login-btn" onClick={() => navigate('/login')} style={{ color: 'var(--primary)', fontWeight: 700 }}>
            Sign In
          </button>
        </p>
      </div>
    </div>
  );
}
