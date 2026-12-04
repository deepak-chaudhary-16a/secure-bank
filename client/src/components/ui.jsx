import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { inr, fmtCard, CATEGORY_META, dt, cap } from '../utils';

const P = {
  home: 'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10', send: 'M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z',
  list: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',
  users: 'M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zM23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75',
  card: 'M2 5h20v14H2zM2 10h20', bank: 'M3 21h18M5 21V10M9 21V10M15 21V10M19 21V10M2 10l10-7 10 7',
  percent: 'M19 5L5 19M6.5 9a2.5 2.5 0 100-5 2.5 2.5 0 000 5zM17.5 20a2.5 2.5 0 100-5 2.5 2.5 0 000 5z',
  clock: 'M12 2a10 10 0 100 20 10 10 0 000-20zM12 6v6l4 2', receipt: 'M4 2v20l3-2 3 2 3-2 3 2 3-2V2l-3 2-3-2-3 2-3-2zM8 8h8M8 12h8M8 16h5',
  bell: 'M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 01-3.4 0', user: 'M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2M12 11a4 4 0 100-8 4 4 0 000 8z',
  shield: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z', logout: 'M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9',
  sun: 'M12 17a5 5 0 100-10 5 5 0 000 10zM12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4',
  moon: 'M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z', plus: 'M12 5v14M5 12h14', arrowUp: 'M12 19V5M5 12l7-7 7 7', arrowDown: 'M12 5v14M19 12l-7 7-7-7',
  download: 'M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3',
  eye: 'M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12zM12 15a3 3 0 100-6 3 3 0 000 6z',
  eyeOff: 'M17.9 17.9A10.9 10.9 0 0112 20C5 20 1 12 1 12a18 18 0 015.1-5.9M9.9 4.2A9 9 0 0112 4c7 0 11 8 11 8a18 18 0 01-2.2 3.2M1 1l22 22',
  lock: 'M5 11h14v10H5zM8 11V7a4 4 0 118 0v4', check: 'M20 6L9 17l-5-5', x: 'M18 6L6 18M6 6l12 12', search: 'M11 19a8 8 0 100-16 8 8 0 000 16zM21 21l-4.3-4.3',
  bolt: 'M13 2L3 14h9l-1 8 10-12h-9z', phone: 'M5 2h14v20H5zM11 18h2', tv: 'M2 7h20v13H2zM17 2l-5 5-5-5', drop: 'M12 2s7 7 7 12a7 7 0 01-14 0c0-5 7-12 7-12z',
  flame: 'M12 2c1 4 5 6 5 11a5 5 0 01-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-4-1-6 1-10z', wifi: 'M5 12.5a10 10 0 0114 0M8.5 16a5 5 0 017 0M12 20h.01M2 9a15 15 0 0120 0',
  car: 'M5 17h14M3 13l2-6h14l2 6v4H3zM7 17v2M17 17v2', menu: 'M3 6h18M3 12h18M3 18h18', trash: 'M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6',
  copy: 'M9 9h11v11H9zM5 15H4V4h11v1', trend: 'M23 6l-9.5 9.5-5-5L1 18M17 6h6v6', layers: 'M12 2l10 5-10 5L2 7zM2 17l10 5 10-5M2 12l10 5 10-5',
  print: 'M6 9V2h12v7M6 18H4v-7h16v7h-2M6 14h12v8H6z', arrowRight: 'M5 12h14M12 5l7 7',
};
export const Icon = ({ name, size = 20, ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...rest}>
    <path d={P[name] || P.card} />
  </svg>
);


export const Logo = ({ size = 34 }) => (
  <span className="logo">
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none">
      <defs>
        <linearGradient id="secureLogo" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#22D3EE" />
          <stop offset="0.55" stopColor="#3B82F6" />
          <stop offset="1" stopColor="#8B5CF6" />
        </linearGradient>
      </defs>

      <path
        d="M20 2L35 8V19C35 28 28 34 20 38C12 34 5 28 5 19V8L20 2Z"
        stroke="url(#secureLogo)"
        strokeWidth="3"
        strokeLinejoin="round"
      />

      <path
        d="M11 17L20 11L29 17H11Z"
        fill="url(#secureLogo)"
      />
      <path
        d="M13 19V27M19 19V27M25 19V27M11 29H29"
        stroke="white"
        strokeWidth="2.5"
        strokeLinecap="round"
      />

      <path
        d="M7 25C12 32 25 32 33 21"
        stroke="url(#secureLogo)"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>

    <b>Secure<span>Bank</span></b>
  </span>
);


export const Spinner = () => <div className="spinner-wrap"><div className="spinner" /></div>;
export const Empty = ({ icon = 'list', title, children }) => (
  <div className="empty"><div className="empty-ic"><Icon name={icon} size={26} /></div><h4>{title}</h4><p>{children}</p></div>
);
export const Badge = ({ tone = 'muted', children }) => <span className={`badge ${tone}`}>{children}</span>;
export const statusTone = (s) => ({ active: 'ok', approved: 'ok', verified: 'ok', success: 'ok', pending: 'warn', frozen: 'danger', blocked: 'danger', rejected: 'danger', closed: 'muted', not_submitted: 'muted' }[s] || 'muted');

export function Modal({ title, onClose, children, wide }) {
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', k); document.body.style.overflow = ''; };
  }, [onClose]);
  return createPortal(
    <div className="modal-bg" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`modal ${wide ? 'wide' : ''}`} role="dialog" aria-modal="true">
        <div className="modal-head"><h3>{title}</h3><button className="icon-btn" onClick={onClose} aria-label="Close"><Icon name="x" size={18} /></button></div>
        {children}
      </div>
    </div>,
    document.body
  );
}

export const Field = ({ label, hint, children }) => (
  <label className="field"><span>{label}</span>{children}{hint && <small>{hint}</small>}</label>
);

// 4-box PIN entry
export function PinInput({ value, onChange }) {
  const refs = useRef([]);
  const set = (i, ch) => {
    if (!/^\d?$/.test(ch)) return;
    const a = value.padEnd(4, ' ').split(''); a[i] = ch || ' ';
    onChange(a.join('').replace(/ /g, '').slice(0, 4).padEnd(0));
    if (ch && i < 3) refs.current[i + 1]?.focus();
  };
  return (
    <div className="pin">
      {[0, 1, 2, 3].map((i) => (
        <input key={i} ref={(el) => (refs.current[i] = el)} type="password" inputMode="numeric" maxLength={1} value={value[i] || ''}
          onChange={(e) => set(i, e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Backspace' && !value[i] && i > 0) refs.current[i - 1]?.focus(); }}
          onPaste={(e) => { const t = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 4); if (t) { e.preventDefault(); onChange(t); } }} />
      ))}
    </div>
  );
}

export function CountUp({ value, format = inr, ms = 900 }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    let raf, t0;
    const step = (t) => { t0 ??= t; const p = Math.min((t - t0) / ms, 1); setV(value * (1 - Math.pow(1 - p, 3))); if (p < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value, ms]);
  return <>{format(v)}</>;
}

// Flip-able virtual card with 3D tilt
export function BankCard({ card, compact }) {
  const [flip, setFlip] = useState(false);
  const [show, setShow] = useState(false);
  const ref = useRef();
  const tilt = (e) => {
    const r = ref.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    ref.current.style.setProperty('--rx', `${-y * 10}deg`); ref.current.style.setProperty('--ry', `${x * 12}deg`);
  };
  const reset = () => { ref.current.style.setProperty('--rx', '0deg'); ref.current.style.setProperty('--ry', '0deg'); };
  const full = fmtCard(card.number);
  const number = show ? full : full.replace(/\d/g, (d, i) => (i >= full.length - 4 ? d : '•'));
  return (
    <div className={`vcard-wrap ${compact ? 'compact' : ''}`} ref={ref} onMouseMove={tilt} onMouseLeave={reset}>
      <div className={`vcard ${flip ? 'flip' : ''} ${card.type} ${card.status}`} onClick={() => setFlip((f) => !f)}>
        <div className="face front">
          <div className="vc-top"><b>{card.type === 'credit' ? 'CREDIT' : 'DEBIT'}</b><span>Secure Bank</span></div>
          <div className="chip" />
          <div className="vc-num">{number}</div>
          <div className="vc-bot">
            <div><small>CARD HOLDER</small><div>{card.holder}</div></div>
            <div><small>EXPIRES</small><div>{card.expiry}</div></div>
            <div className="net">{card.network}</div>
          </div>
          {card.status === 'blocked' && <div className="blocked-tag">BLOCKED</div>}
        </div>
        <div className="face back"><div className="strip" /><div className="cvv"><small>CVV</small><b>{show ? card.cvv : '•••'}</b></div><p>Tap to flip back</p></div>
      </div>
      {!compact && <button className="btn ghost sm reveal" onClick={() => setShow((s) => !s)}><Icon name={show ? 'eyeOff' : 'eye'} size={15} /> {show ? 'Hide' : 'Reveal'} details</button>}
    </div>
  );
}

export function TxnRow({ t, onClick }) {
  const m = CATEGORY_META[t.category] || CATEGORY_META.transfer;
  return (
    <button className="txn" onClick={onClick}>
      <span className="txn-ic" style={{ '--c': m.color }}><Icon name={m.icon} size={18} /></span>
      <span className="txn-body"><b>{t.description || cap(t.category)}</b><small>{dt(t.createdAt)} · {cap(t.category)}</small></span>
      <span className={`txn-amt ${t.type}`}>{t.type === 'credit' ? '+' : '−'}{inr(t.amount, 2)}</span>
    </button>
  );
}

export function PageHead({ title, sub, children }) {
  return <div className="page-head"><div><h1>{title}</h1>{sub && <p>{sub}</p>}</div><div className="actions">{children}</div></div>;
}
