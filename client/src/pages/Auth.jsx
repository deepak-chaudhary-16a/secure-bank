
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Field, Logo, PinInput, Icon } from '../components/ui';
import { useForm } from '../utils';

function Art({ title, text }) {
  return (
    <div className="auth-art">
      <span
        className="orb"
        style={{
          width: 300,
          height: 300,
          right: -80,
          top: 80
        }}
      />
      <span
        className="orb"
        style={{
          width: 180,
          height: 180,
          left: 60,
          bottom: 100,
          animationDelay: '-5s'
        }}
      />

      <Link to="/">
        <Logo />
      </Link>

      <div style={{ position: 'relative' }}>
        <h2>{title}</h2>
        <p>{text}</p>
      </div>

      <div
        className="row wrap"
        style={{ opacity: 0.85, fontSize: '.88rem' }}
      >
        <Icon name="shield" size={18} />
        256-bit encryption · PIN protected payments · Instant alerts
      </div>
    </div>
  );
}

export function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const toast = useToast();

  const [f, bind, setF] = useForm({
    email: '',
    password: ''
  });

  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    setBusy(true);

    try {
      const u = await login(f.email.trim(), f.password);

      toast.success(
        'Welcome back, ' + u.name.split(' ')[0]
      );

      nav(u.role === 'admin' ? '/admin' : '/dashboard');

    } catch (ex) {
      setErr(ex.message);
    } finally {
      setBusy(false);
    }
  };

  const fillDemo = () => {
    setF({
      email: 'demo@securebank.com',
      password: 'demo123'
    });
    setErr('');
  };

  const fillAdmin = () => {
    setF({
      email: 'admin@securebank.com',
      password: 'admin123'
    });
    setErr('');
  };

  return (
    <div className="auth">

      <Art
        title="Your money, in orbit."
        text="Log in to manage accounts, send money instantly, track spending and grow your savings."
      />

      <div className="auth-form">
        <form className="auth-box" onSubmit={submit}>

          <h1>Welcome back</h1>

          <p
            className="muted"
            style={{ marginBottom: 24 }}
          >
            Login to your Secure Bank account
          </p>

          {err && (
            <div className="err">
              {err}
            </div>
          )}

          <Field label="Email">
            <input
              type="email"
              required
              autoFocus
              placeholder="you@example.com"
              {...bind('email')}
            />
          </Field>

          <Field label="Password">
            <div style={{ position: 'relative' }}>
              <input
                type={show ? 'text' : 'password'}
                required
                placeholder="••••••••"
                {...bind('password')}
              />

              <button
                type="button"
                className="icon-btn"
                style={{
                  position: 'absolute',
                  right: 4,
                  top: 4,
                  width: 36,
                  height: 36
                }}
                onClick={() => setShow(!show)}
              >
                <Icon
                  name={show ? 'eyeOff' : 'eye'}
                  size={16}
                />
              </button>
            </div>
          </Field>

          <button
            className="btn primary block"
            disabled={busy}
          >
            {busy ? 'Signing in…' : 'Login'}
          </button>

          <div
            className="row mt wrap"
            style={{ gap: 8 }}
          >
            <button
              type="button"
              className="btn ghost sm grow"
              onClick={fillDemo}
            >
              Fill demo user
            </button>

            <button
              type="button"
              className="btn ghost sm grow"
              onClick={fillAdmin}
            >
              Fill admin
            </button>
          </div>

          <p className="muted center mt">
            New here?{' '}
            <Link
              to="/register"
              style={{
                color: 'var(--accent)',
                fontWeight: 700
              }}
            >
              Open an account
            </Link>
          </p>

        </form>
      </div>
    </div>
  );
}

export function Register() {
  const { register } = useAuth();
  const nav = useNavigate();
  const toast = useToast();

  const [step, setStep] = useState(0);

  const [f, bind] = useForm({
    name: '',
    email: '',
    phone: '',
    dob: '',
    address: '',
    password: '',
    confirm: ''
  });

  const [pin, setPin] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const next = (e) => {
    e.preventDefault();
    setErr('');

    if (step === 0) {
      if (!/^[6-9]\d{9}$/.test(f.phone)) {
        return setErr(
          'Enter a valid 10 digit Indian mobile number'
        );
      }

      return setStep(1);
    }

    if (f.password.length < 6) {
      return setErr(
        'Password must be at least 6 characters'
      );
    }

    if (f.password !== f.confirm) {
      return setErr('Passwords do not match');
    }

    if (pin.length !== 4) {
      return setErr(
        'Set a 4 digit transaction PIN'
      );
    }

    setBusy(true);

    register({ ...f, pin })
      .then(() => {
        toast.success('Account created! 🎉');
        nav('/dashboard');
      })
      .catch((ex) => {
        setErr(ex.message);
      })
      .finally(() => {
        setBusy(false);
      });
  };

  return (
    <div className="auth">

      <Art
        title="Open an account in 2 minutes."
        text="Zero paperwork. Get a savings account and a RuPay debit card the moment you sign up."
      />

      <div className="auth-form">
        <form className="auth-box" onSubmit={next}>

          <h1>Create account</h1>

          <p className="muted">
            Step {step + 1} of 2 —{' '}
            {step === 0 ? 'Personal details' : 'Security'}
          </p>

          <div className="steps">
            <i className="on" />
            <i className={step ? 'on' : ''} />
          </div>

          {err && (
            <div className="err">
              {err}
            </div>
          )}

          {step === 0 ? (
            <>
              <Field label="Full name">
                <input
                  required
                  placeholder="As per PAN card"
                  {...bind('name')}
                />
              </Field>

              <Field label="Email">
                <input
                  type="email"
                  required
                  placeholder="you@example.com"
                  {...bind('email')}
                />
              </Field>

              <div className="form-row">

                <Field label="Mobile">
                  <input
                    required
                    maxLength={10}
                    inputMode="numeric"
                    placeholder="9876543210"
                    {...bind('phone')}
                  />
                </Field>

                <Field label="Date of birth">
                  <input
                    type="date"
                    required
                    max={new Date().toISOString().slice(0, 10)}
                    {...bind('dob')}
                  />
                </Field>

              </div>

              <Field label="Address">
                <input
                  placeholder="City, State"
                  {...bind('address')}
                />
              </Field>

              <button className="btn primary block">
                Continue{' '}
                <Icon name="arrowRight" size={16} />
              </button>
            </>
          ) : (
            <>
              <Field label="Password">
                <input
                  type="password"
                  required
                  minLength={6}
                  {...bind('password')}
                />
              </Field>

              <Field label="Confirm password">
                <input
                  type="password"
                  required
                  {...bind('confirm')}
                />
              </Field>

              <Field
                label="Transaction PIN (4 digits)"
                hint="Needed to confirm every payment. Never share it."
              >
                <PinInput
                  value={pin}
                  onChange={setPin}
                />
              </Field>

              <div className="row">

                <button
                  type="button"
                  className="btn ghost"
                  onClick={() => setStep(0)}
                >
                  Back
                </button>

                <button
                  className="btn primary grow"
                  disabled={busy}
                >
                  {busy ? 'Creating…' : 'Create account'}
                </button>

              </div>
            </>
          )}

          <p className="muted center mt">
            Already a member?{' '}
            <Link
              to="/login"
              style={{
                color: 'var(--accent)',
                fontWeight: 700
              }}
            >
              Login
            </Link>
          </p>

        </form>
      </div>
    </div>
  );
}
