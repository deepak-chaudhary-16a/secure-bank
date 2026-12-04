import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Lock, Mail, Phone, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useUI } from '../context/UIContext';
import { errMsg } from '../api';
import { Logo, Spinner } from '../components/ui';

export default function Register() {
  const { register } = useAuth();
  const { toast } = useUI();
  const nav = useNavigate();
  const [step, setStep] = useState(1);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [f, setF] = useState({ name: '', email: '', phone: '', password: '', confirm: '', pin: '', accountType: 'savings', agree: false });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  const next = (e) => {
    e.preventDefault();
    setErr('');
    if (f.name.trim().length < 2) return setErr('Please enter your full name');
    if (!/^[6-9]\d{9}$/.test(f.phone)) return setErr('Enter a valid 10-digit mobile number');
    if (f.password.length < 6) return setErr('Password must be at least 6 characters');
    if (f.password !== f.confirm) return setErr('Passwords do not match');
    setStep(2);
  };

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    if (!/^\d{4}$/.test(f.pin)) return setErr('PIN must be exactly 4 digits');
    if (!f.agree) return setErr('Please accept the terms to continue');
    setBusy(true);
    try {
      const u = await register({ name: f.name, email: f.email, phone: f.phone, password: f.password, pin: f.pin, accountType: f.accountType });
      toast(`Account created! Your A/c no. is ${u.accountNumber}`, 'success');
      nav('/app');
    } catch (e2) {
      setErr(errMsg(e2));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth">
      <div className="auth-side">
        <Link to="/" style={{ position: 'relative' }}><Logo /></Link>
        <div>
          <h2>Open your account in under two minutes.</h2>
          <ul>
            <li>✅ Zero balance, zero fees, zero paperwork</li>
            <li>🎁 ₹10,000 demo welcome bonus on sign-up</li>
            <li>🪪 Personal account number & UPI ID instantly</li>
            <li>💳 Virtual card, loans and FDs ready to use</li>
          </ul>
        </div>
        <small style={{ position: 'relative', opacity: 0.7 }}>© Secure Bank · Demo project</small>
      </div>

      <div className="auth-form">
        <div className="auth-box">
          <h1>Create account</h1>
          <p className="muted">Step {step} of 2 — {step === 1 ? 'Your details' : 'Secure your account'}</p>
          <div className="stepper"><i className="on" /><i className={step === 2 ? 'on' : ''} /></div>

          {step === 1 && (
            <form onSubmit={next}>
              <div className="field">
                <label className="label">Full name</label>
                <div className="input-icon"><User size={18} /><input className="input" placeholder="As per your ID" value={f.name} onChange={set('name')} required autoFocus /></div>
              </div>
              <div className="field">
                <label className="label">Email</label>
                <div className="input-icon"><Mail size={18} /><input className="input" type="email" placeholder="you@example.com" value={f.email} onChange={set('email')} required /></div>
              </div>
              <div className="field">
                <label className="label">Mobile number</label>
                <div className="input-icon"><Phone size={18} /><input className="input" inputMode="numeric" maxLength={10} placeholder="9876543210" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value.replace(/\D/g, '') })} required /></div>
              </div>
              <div className="form-grid">
                <div className="field">
                  <label className="label">Password</label>
                  <div className="input-icon"><Lock size={18} /><input className="input" type="password" placeholder="Min 6 chars" value={f.password} onChange={set('password')} required /></div>
                </div>
                <div className="field">
                  <label className="label">Confirm</label>
                  <div className="input-icon"><Lock size={18} /><input className="input" type="password" placeholder="Repeat" value={f.confirm} onChange={set('confirm')} required /></div>
                </div>
              </div>
              {err && <p className="hint bad" style={{ marginBottom: 14, fontWeight: 600 }}>⚠ {err}</p>}
              <button className="btn btn-primary btn-block btn-lg">Continue <ArrowRight size={18} /></button>
            </form>
          )}

          {step === 2 && (
            <form onSubmit={submit}>
              <div className="field">
                <label className="label">Account type</label>
                <div className="acct-type">
                  {[['savings', 'Savings', 'Earn interest, everyday use'], ['current', 'Current', 'For business & high volume']].map(([k, t, s]) => (
                    <button type="button" key={k} className={`acct-opt ${f.accountType === k ? 'on' : ''}`} onClick={() => setF({ ...f, accountType: k })}>
                      <b>{t}</b><span>{s}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div className="field">
                <label className="label">4-digit transaction PIN</label>
                <input className="input mono" style={{ letterSpacing: '.6em', fontSize: 22, textAlign: 'center' }} type="password" inputMode="numeric" maxLength={4} placeholder="••••" value={f.pin} onChange={(e) => setF({ ...f, pin: e.target.value.replace(/\D/g, '') })} />
                <span className="hint">You will need this PIN to authorise every payment. Never share it.</span>
              </div>
              <label className="row" style={{ marginBottom: 18, fontSize: 14, cursor: 'pointer', alignItems: 'flex-start' }}>
                <input type="checkbox" checked={f.agree} onChange={set('agree')} style={{ marginTop: 4, accentColor: '#7C5CFF' }} />
                <span className="muted">I agree to the Terms & Privacy Policy and understand this is a demo banking project.</span>
              </label>
              {err && <p className="hint bad" style={{ marginBottom: 14, fontWeight: 600 }}>⚠ {err}</p>}
              <div className="row">
                <button type="button" className="btn btn-ghost btn-lg" onClick={() => { setStep(1); setErr(''); }}><ArrowLeft size={18} /></button>
                <button className="btn btn-primary btn-lg grow" disabled={busy}>{busy ? <Spinner /> : 'Create my account'}</button>
              </div>
            </form>
          )}

          <p className="center muted mt">Already a customer? <Link to="/login" className="grad-text" style={{ fontWeight: 700 }}>Log in</Link></p>
        </div>
      </div>
    </div>
  );
}
