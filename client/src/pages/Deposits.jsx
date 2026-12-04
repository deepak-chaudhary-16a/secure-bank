import { useState } from 'react';
import api from '../api';
import { useToast } from '../context/ToastContext';
import { useFetch, inr, fdRate, fdMaturity, dt } from '../utils';
import { Icon, Spinner, Modal, Field, PinInput, PageHead, Empty, Badge, statusTone } from '../components/ui';

export default function Deposits() {
  const { data, loading, reload } = useFetch(() => api.get('/deposits'));
  const accs = useFetch(() => api.get('/accounts'));
  const toast = useToast();
  const [f, setF] = useState({ principal: 25000, tenureMonths: 12, account: '' });
  const [modal, setModal] = useState(false); const [pin, setPin] = useState(''); const [busy, setBusy] = useState(false); const [err, setErr] = useState('');
  const rate = fdRate(+f.tenureMonths), mat = fdMaturity(+f.principal, rate, +f.tenureMonths);

  const create = async () => {
    setBusy(true); setErr('');
    try { await api.post('/deposits', { ...f, account: f.account || accs.data[0]._id, pin }); toast.success('Fixed deposit created'); setModal(false); setPin(''); reload(); }
    catch (e) { setErr(e.message); } finally { setBusy(false); }
  };
  const close = async (fd) => {
    if (!confirm(new Date() < new Date(fd.maturityDate) ? 'Close before maturity? You will receive reduced interest (4% p.a.).' : 'Close FD and credit maturity amount?')) return;
    try { const { data: r } = await api.post(`/deposits/${fd._id}/close`); toast.success(`${inr(r.payout)} credited to your account`); reload(); } catch (e) { toast.error(e.message); }
  };
  if (loading) return <Spinner />;
  return (
    <>
      <PageHead title="Fixed deposits" sub="Earn up to 7.5% p.a. — interest compounded quarterly" />
      <div className="grid g-main">
        <div className="card">
          <h3>Open a new FD</h3>
          <Field label={`Amount: ${inr(f.principal)}`}><input type="range" min="1000" max="1000000" step="1000" value={f.principal} onChange={(e) => setF({ ...f, principal: e.target.value })} /></Field>
          <Field label={`Tenure: ${f.tenureMonths} months`}><input type="range" min="3" max="120" step="3" value={f.tenureMonths} onChange={(e) => setF({ ...f, tenureMonths: e.target.value })} /></Field>
          <Field label="Debit from"><select value={f.account} onChange={(e) => setF({ ...f, account: e.target.value })}>{accs.data?.map((a) => <option key={a._id} value={a._id}>{a.type} · {a.accountNumber} — {inr(a.balance)}</option>)}</select></Field>
          <button className="btn primary block" onClick={() => setModal(true)}>Continue</button>
        </div>
        <div className="card hero center" style={{ alignSelf: 'start' }}>
          <small style={{ position: 'relative', zIndex: 1 }}>You will get at maturity</small><div className="big" style={{ position: 'relative', zIndex: 1 }}>{inr(mat)}</div>
          <dl className="kv" style={{ position: 'relative', zIndex: 1, textAlign: 'left' }}><dt>Interest rate</dt><dd>{rate}% p.a.</dd><dt>Interest earned</dt><dd>{inr(mat - f.principal)}</dd></dl>
        </div>
      </div>
      <h3 className="mt" style={{ fontFamily: 'Sora' }}>My deposits</h3>
      {!data.length ? <div className="card mt"><Empty icon="clock" title="No deposits yet">Start saving with a fixed deposit.</Empty></div> :
        <div className="grid g3 mt">{data.map((d) => (
          <div key={d._id} className="card">
            <div className="row between"><Badge tone={statusTone(d.status)}>{d.status}</Badge><small className="muted">{d.rate}% · {d.tenureMonths}m</small></div>
            <div className="big" style={{ fontSize: '1.6rem', margin: '10px 0 2px' }}>{inr(d.principal)}</div><small className="muted">→ {inr(d.maturityAmount)} on {dt(d.maturityDate, false)}</small>
            {d.status === 'active' && <button className="btn ghost sm block mt" onClick={() => close(d)}>{new Date() >= new Date(d.maturityDate) ? 'Redeem' : 'Close early'}</button>}
          </div>))}</div>}
      {modal && <Modal title="Confirm fixed deposit" onClose={() => { setModal(false); setPin(''); setErr(''); }}>
        <p className="center">Lock <b>{inr(f.principal)}</b> for {f.tenureMonths} months at {rate}%</p>{err && <div className="err mt">{err}</div>}
        <Field label="Transaction PIN"><PinInput value={pin} onChange={setPin} /></Field><button className="btn primary block" disabled={pin.length < 4 || busy} onClick={create}>Create FD</button></Modal>}
    </>
  );
}
