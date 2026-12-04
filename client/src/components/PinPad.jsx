import { useEffect, useState } from 'react';
import { Delete, Lock, X } from 'lucide-react';

export default function PinPad({ title, subtitle, onDone }) {
  const [pin, setPin] = useState('');

  useEffect(() => {
    const onKey = (e) => {
      if (/^\d$/.test(e.key)) setPin((p) => (p.length < 4 ? p + e.key : p));
      else if (e.key === 'Backspace') setPin((p) => p.slice(0, -1));
      else if (e.key === 'Escape') onDone(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onDone]);

  useEffect(() => {
    if (pin.length === 4) {
      const t = setTimeout(() => onDone(pin), 180);
      return () => clearTimeout(t);
    }
  }, [pin, onDone]);

  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'x', '0', 'del'];

  return (
    <div className="overlay" onClick={() => onDone(null)}>
      <div className="modal sm center" onClick={(e) => e.stopPropagation()}>
        <button className="icon-btn modal-x" onClick={() => onDone(null)} aria-label="Cancel">
          <X size={18} />
        </button>
        <div className="avatar" style={{ background: 'var(--grad)', color: '#04101a', margin: '0 auto 14px' }}>
          <Lock size={20} />
        </div>
        <h3 style={{ fontSize: 22 }}>{title}</h3>
        {subtitle && <p className="muted mt-s">{subtitle}</p>}
        <div className="pin-dots">
          {[0, 1, 2, 3].map((i) => (
            <i key={i} className={i < pin.length ? 'f' : ''} />
          ))}
        </div>
        <div className="keypad">
          {keys.map((k) =>
            k === 'x' ? (
              <span key={k} />
            ) : k === 'del' ? (
              <button key={k} className="key" onClick={() => setPin((p) => p.slice(0, -1))} aria-label="Delete">
                <Delete size={22} />
              </button>
            ) : (
              <button key={k} className="key" onClick={() => setPin((p) => (p.length < 4 ? p + k : p))}>
                {k}
              </button>
            )
          )}
        </div>
        <p className="hint mt">🔒 256-bit encrypted · Never share your PIN</p>
      </div>
    </div>
  );
}
