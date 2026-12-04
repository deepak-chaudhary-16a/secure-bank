import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, Lock, Mail, ShieldCheck, Zap, CreditCard, PiggyBank } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useUI } from '../context/UIContext';
import { errMsg } from '../api';
import { Logo, Spinner } from '../components/ui';

export default function Login() {
  const { login } = useAuth();
  const { toast } = useUI();
  const nav = useNavigate();
  const [f, setF] = useState({ email: '', password: '' });
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    setBusy(true);
    try {
      const u = await login(f.email, f.password);
      toast(`Welcome back, ${u.name.split(' ')[0]}!`, 'success');
      nav(u.role === 'admin' ? '/app/admin' : '/app');
    } catch (e2) {
      setErr(errMsg(e2));
    } finally {
      setBusy(false);
    }
  };

  const fill = (email, password) => setF({ email, password });

  return (
    <div className="auth">
      <div className="auth-side">
        <Link to="/" style={{ position: 'relative' }}><Logo /></Link>
        <div>
          <h2>Welcome back to the future of banking.</h2>
          <ul>
            <li><ShieldCheck size={20} /> PIN-protected, lockout-secured payments</li>
            <li><Zap size={20} /> Instant IMPS / NEFT / UPI transfers</li>
            <li><CreditCard size={20} /> Freeze & control your cards in one tap</li>
            <li><PiggyBank size={20} /> Grow savings with fixed deposits</li>
          </ul>
        </div>
        <small style={{ position: 'relative', opacity: 0.7 }}>© Secure Bank · Demo project</small>
      </div>

      <div className="auth-form">
        <form className="auth-box" onSubmit={submit}>
          <div className="hide-lg" style={{ marginBottom: 28 }}><Link to="/"><Logo size={34} /></Link></div>
          <h1>Log in</h1>
          <p className="muted" style={{ marginBottom: 28 }}>Enter your credentials to access your account.</p>

          <div className="field">
            <label className="label">Email</label>
            <div className="input-icon">
              <Mail size={18} />
              <input className="input" type="email" placeholder="you@example.com" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} required autoFocus />
            </div>
          </div>
          <div className="field">
            <label className="label">Password</label>
            <div className="input-icon">
              <Lock size={18} />
              <input className="input" type={show ? 'text' : 'password'} placeholder="••••••••" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} required />
              <button type="button" className="suffix icon-btn" style={{ width: 34, height: 34 }} onClick={() => setShow(!show)} aria-label="Show password">
                {show ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {err && <p className="hint bad" style={{ marginBottom: 14, fontWeight: 600 }}>⚠ {err}</p>}

          <button className="btn btn-primary btn-block btn-lg" disabled={busy}>
            {busy ? <Spinner /> : <>Log in <ArrowRight size={18} /></>}
          </button>

          <p className="center muted mt">
            New to Secure Bank? <Link to="/register" className="grad-text" style={{ fontWeight: 700 }}>Open an account</Link>
          </p>

          <div className="demo-box">
            <b style={{ fontSize: 13 }}>🎓 Demo accounts (after running <code>npm run seed</code>)</b>
            <div className="row wrap mt-s">
              <button type="button" className="chip" onClick={() => fill('demo@Secure Bank.com', 'Demo@123')}>Customer · PIN 1234</button>
              <button type="button" className="chip" onClick={() => fill('admin@Secure Bank.com', 'Admin@123')}>Admin</button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
