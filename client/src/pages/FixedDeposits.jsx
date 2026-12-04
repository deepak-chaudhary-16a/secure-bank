import { useEffect, useState } from 'react';
import { PiggyBank, TrendingUp } from 'lucide-react';
import api, { errMsg } from '../api';
import { useAuth } from '../context/AuthContext';
import { useUI } from '../context/UIContext';
import { Empty, PageHead, Skeleton, Spinner } from '../components/ui';
import { fdate, inr, inr0 } from '../utils';

const RATES = { 6: 6.5, 12: 7.1, 24: 7.3, 36: 7.5, 60: 7.0 };
const maturity = (p, r, m) => p * Math.pow(1 + r / 400, 4 * (m / 12));

export default function FixedDeposits() {
  const { user, refresh } = useAuth();
  const { toast, askPin } = useUI();
  const [items, setItems] = useState(null);
  const [amount, setAmount] = useState('');
  const [months, setMonths] = useState(12);
  const [busy, setBusy] = useState(false);

  const load = () => api.get('/fd').then((r) => setItems(r.data.items)).catch((e) => toast(errMsg(e), 'error'));
  useEffect(() => { load().then(refresh); }, []); // eslint-disable-line

  const amt = Number(amount) || 0;
  const rate = RATES[months];
  const mat = amt ? maturity(amt, rate, months) : 0;

  const create = async (e) => {
    e.preventDefault();
    if (amt < 1000) return toast('Minimum FD amount is ₹1,000', 'error');
    if (amt > user.balance) return toast('Insufficient balance', 'error');
    const pin = await askPin('Authorize FD', `Lock ${inr(amt)} for ${months} months`);
    if (!pin) return;
    setBusy(true);
    try {
      await api.post('/fd', { amount: amt, tenureMonths: months, pin });
      toast('Fixed Deposit created 🎉', 'success');
      setAmount('');
      await load(); await refresh();
    } catch (e2) { toast(errMsg(e2), 'error'); }
    finally { setBusy(false); }
  };

  const brk = async (fd) => {
    if (!window.confirm('Close this FD early? You will earn reduced interest (1% lower).')) return;
    const pin = await askPin('Authorize premature closure');
    if (!pin) return;
    try {
      const { data } = await api.post(`/fd/${fd._id}/break`, { pin });
      toast(`FD closed. ${inr(data.payout)} credited.`, 'success');
      await load(); await refresh();
    } catch (e) { toast(errMsg(e), 'error'); }
  };

  const active = (items || []).filter((f) => f.status === 'active');
  const invested = active.reduce((s, f) => s + f.principal, 0);
  const expected = active.reduce((s, f) => s + f.maturityAmount, 0);

  return (
    <>
      <PageHead title="Fixed deposits" sub="Lock your savings for guaranteed, compounding returns." />

      <div className="grid g3 mb">
        <div className="card stat-tile"><small><PiggyBank size={16} color="var(--violet-2)" /> Invested</small><b>{inr0(invested)}</b></div>
        <div className="card stat-tile"><small><TrendingUp size={16} color="var(--mint)" /> Expected maturity</small><b className="credit">{inr0(expected)}</b></div>
        <div className="card stat-tile"><small>Active FDs</small><b>{active.length}</b></div>
      </div>

      <div className="bento">
        <form className="card s5" onSubmit={create}>
          <div className="card-title">Open a new FD</div>
          <div className="field">
            <label className="label">Amount</label>
            <div className="amount-wrap"><input className="input amount-input" inputMode="decimal" placeholder="10,000" value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^\d.]/g, ''))} /></div>
            <div className="chips">{[10000, 25000, 50000, 100000].map((v) => <button type="button" key={v} className="chip" onClick={() => setAmount(String(v))}>{inr0(v)}</button>)}</div>
          </div>
          <div className="field">
            <label className="label">Tenure</label>
            <div className="chips">
              {Object.entries(RATES).map(([m, r]) => (
                <button type="button" key={m} className={`chip ${months === Number(m) ? 'on' : ''}`} onClick={() => setMonths(Number(m))}>
                  {m >= 12 ? `${m / 12} yr` : `${m} mo`}<b className="grad-text">{r}%</b>
                </button>
              ))}
            </div>
          </div>
          <div className="mini-stat mb">
            <small>Estimated maturity value</small>
            <b className="credit">{amt ? inr(mat) : '₹ —'}</b>
            {amt > 0 && <small style={{ marginTop: 4 }}>You earn {inr(mat - amt)} at {rate}% p.a.</small>}
          </div>
          <button className="btn btn-primary btn-block btn-lg" disabled={busy}>{busy ? <Spinner /> : 'Create fixed deposit'}</button>
          <p className="hint mt-s">Interest compounds quarterly. Premature closure is allowed with a 1% lower rate.</p>
        </form>

        <div className="s7 col" style={{ gap: 14 }}>
          {!items ? <Skeleton h={200} /> : items.length === 0 ? (
            <div className="card"><Empty icon={PiggyBank} title="No fixed deposits" text="Open your first FD to start earning up to 7.5% p.a." /></div>
          ) : items.map((f) => {
            const total = new Date(f.maturityDate) - new Date(f.startDate);
            const done = Math.min(100, ((Date.now() - new Date(f.startDate)) / total) * 100);
            return (
              <div className="card" key={f._id}>
                <div className="row between">
                  <div><small className="dim">Principal</small><div style={{ font: '800 26px var(--font-h)', letterSpacing: '-.03em' }}>{inr0(f.principal)}</div></div>
                  <span className={`badge ${f.status}`}>{f.status}</span>
                </div>
                <div className="grid g3 mt-s" style={{ gap: 10 }}>
                  <div className="mini-stat"><small>Rate</small><b>{f.rate}%</b></div>
                  <div className="mini-stat"><small>Tenure</small><b>{f.tenureMonths} mo</b></div>
                  <div className="mini-stat"><small>{f.status === 'active' ? 'Maturity' : 'Paid out'}</small><b className="credit">{inr0(f.closedAmount ?? f.maturityAmount)}</b></div>
                </div>
                {f.status === 'active' && (
                  <>
                    <div className="row between mt" style={{ marginBottom: 8 }}><small className="dim">{fdate(f.startDate)}</small><small className="dim">Matures {fdate(f.maturityDate)}</small></div>
                    <div className="progress"><i style={{ width: `${done}%` }} /></div>
                    <button className="btn btn-danger btn-sm mt" onClick={() => brk(f)}>Close prematurely</button>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
