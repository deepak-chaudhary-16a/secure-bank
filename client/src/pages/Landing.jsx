import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon, Logo, BankCard } from '../components/ui';
import { inr, calcEmi } from '../utils';

const FEATURES = [
  ['send', 'Instant transfers', 'Move money to any Secure Bank account in a second, with PIN-protected confirmation and daily limits.', 'w2'],
  ['card', 'Smart cards', 'Freeze, set limits and control online usage in a tap.'],
  ['clock', 'Fixed deposits', 'Up to 7.5% p.a. with live maturity preview.'],
  ['percent', 'Loans in minutes', 'Personal, home, car and education loans with transparent EMI.'],
  ['receipt', 'Bill payments', 'Electricity, mobile, DTH, FASTag and more — all in one place.'],
  ['trend', 'Spending insights', 'Beautiful charts show where your money goes each month.', 'w2'],
];

export default function Landing() {
  const [amt, setAmt] = useState(500000); const [ten, setTen] = useState(36);
  const emi = calcEmi(amt, 9.5, ten);
  const demo = (type, net, num) => ({ type, network: net, number: num, holder: 'YOUR NAME', expiry: '12/31', cvv: '123', status: 'active' });
  return (
    <div>
      <header className="land-nav">
        <Logo />
        <nav><a href="#features">Features</a><a href="#calc">EMI Calculator</a><a href="#security">Security</a></nav>
        <div className="row"><Link to="/login" className="btn ghost sm">Login</Link><Link to="/register" className="btn primary sm">Open account</Link></div>
      </header>
      <section className="sect l-hero">
        <div>
          <span className="pill"><Icon name="bolt" size={14} /> Zero-balance accounts · Instant card</span>
          <h1>Banking that moves at <em>your speed.</em></h1>
          <p>Secure Bank brings savings, payments, cards, loans and deposits into one beautifully simple app. No branches. No queues. Just your money — in orbit.</p>
          <div className="row wrap"><Link to="/register" className="btn primary">Open free account <Icon name="arrowRight" size={16} /></Link><Link to="/login" className="btn ghost">Try the demo</Link></div>
        </div>
        <div className="stack">
          <div className="vcard-wrap c1"><BankCard compact card={demo('credit', 'MASTERCARD', '5214889900127731')} /></div>
          <div className="vcard-wrap c2"><BankCard compact card={demo('debit', 'VISA', '4539120045678820')} /></div>
          <div className="glass-float"><small className="muted">Salary credited</small><div style={{ fontFamily: 'Sora', fontWeight: 700, color: 'var(--ok)' }}>+ ₹65,000.00</div></div>
        </div>
      </section>
      <section className="sect" style={{ paddingTop: 0 }}>
        <div className="card stats-strip"><div><b>2M+</b>Customers</div><div><b>₹48Cr</b>Daily volume</div><div><b>99.99%</b>Uptime</div><div><b>4.9★</b>App rating</div></div>
      </section>
      <section className="sect" id="features">
        <h2>Everything a bank should be.</h2><p className="muted" style={{ marginBottom: 32 }}>All the features you expect, none of the clutter.</p>
        <div className="bento">{FEATURES.map(([ic, t, d, w]) => <div key={t} className={`card ${w || ''}`}><div className="ic"><Icon name={ic} /></div><h3 style={{ margin: 0 }}>{t}</h3><p>{d}</p></div>)}</div>
      </section>
      <section className="sect" id="calc">
        <div className="card grid g2" style={{ alignItems: 'center', padding: 34 }}>
          <div><h2>Plan your loan</h2><p className="muted">Drag the sliders — see your EMI instantly at 9.5% p.a.</p>
            <div className="field mt"><span>Loan amount: {inr(amt)}</span><input type="range" min="50000" max="5000000" step="50000" value={amt} onChange={(e) => setAmt(+e.target.value)} /></div>
            <div className="field"><span>Tenure: {ten} months</span><input type="range" min="6" max="120" step="6" value={ten} onChange={(e) => setTen(+e.target.value)} /></div></div>
          <div className="hero card center" style={{ padding: 36 }}><small>Your monthly EMI</small><div className="big">{inr(emi)}</div><small>Total payable {inr(emi * ten)}</small></div>
        </div>
      </section>
      <section className="sect" id="security">
        <div className="grid g3">
          {[['lock', 'PIN-protected', 'Every payment needs your 4-digit transaction PIN.'], ['shield', 'Bank-grade security', 'Passwords hashed with bcrypt, sessions secured with JWT.'], ['bell', 'Instant alerts', 'Know about every credit and debit the moment it happens.']].map(([i, t, d]) =>
            <div className="card" key={t}><Icon name={i} size={28} /><h3 style={{ margin: '14px 0 6px' }}>{t}</h3><p className="muted">{d}</p></div>)}
        </div>
      </section>
      <footer className="foot"><Logo size={26} /><p style={{ marginTop: 10 }}>© {new Date().getFullYear()} Secure Bank — College MERN project. Demo only, not a real bank.</p></footer>
    </div>
  );
}
