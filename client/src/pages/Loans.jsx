import { useState } from 'react';
import api from '../api';
import { useToast } from '../context/ToastContext';
import { useFetch, inr, calcEmi, cap, dt } from '../utils';
import { Icon, Spinner, Modal, Field, PinInput, PageHead, Empty, Badge, statusTone } from '../components/ui';

const RATES = { personal: 11.5, home: 8.75, car: 9.5, education: 8.5 };

export default function Loans() {
  const { data, loading, reload } = useFetch(() => api.get('/loans'));
  const accs = useFetch(() => api.get('/accounts'));
  const toast = useToast();
  const [f, setF] = useState({ type: 'personal', amount: 200000, tenureMonths: 24, account: '', purpose: '' });
  const [pay, setPay] = useState(null); const [pin, setPin] = useState(''); const [busy, setBusy] = useState(false); const [err, setErr] = useState('');
  const rate = RATES[f.type]; const emi = calcEmi(+f.amount, rate, +f.tenureMonths);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const apply = async (e) => {
    e.preventDefault(); setBusy(true);
    try { await api.post('/loans', { ...f, account: f.account || accs.data[0]._id }); toast.success('Application submitted for approval'); reload(); }
    catch (ex) { toast.error(ex.message); } finally { setBusy(false); }
  };
  const payEmi = async () => {
    setBusy(true); setErr('');
    try { await api.post(`/loans/${pay._id}/pay-emi`, { pin }); toast.success('EMI paid'); setPay(null); setPin(''); reload(); }
    catch (ex) { setErr(ex.message); } finally { setBusy(false); }
  };
  if (loading) return <Spinner />;
  return (
    <>
      <PageHead title="Loans" sub="Transparent rates · instant EMI preview · approval by bank" />
      <div className="grid g-main">
        <form className="card" onSubmit={apply}>
          <h3>Apply for a loan</h3>
          <div className="form-row"><Field label="Loan type"><select value={f.type} onChange={set('type')}>{Object.entries(RATES).map(([k, v]) => <option key={k} value={k}>{cap(k)} — {v}% p.a.</option>)}</select></Field>
            <Field label="Credit amount to"><select value={f.account} onChange={set('account')}>{accs.data?.map((a) => <option key={a._id} value={a._id}>{a.type} · {a.accountNumber}</option>)}</select></Field></div>
          <Field label={`Amount: ${inr(f.amount)}`}><input type="range" min="10000" max="5000000" step="10000" value={f.amount} onChange={set('amount')} /></Field>
          <Field label={`Tenure: ${f.tenureMonths} months`}><input type="range" min="6" max="120" step="6" value={f.tenureMonths} onChange={set('tenureMonths')} /></Field>
          <Field label="Purpose"><input placeholder="e.g. Home renovation" maxLength={80} value={f.purpose} onChange={set('purpose')} /></Field>
          <button className="btn primary block" disabled={busy}>Submit application</button>
        </form>
        <div className="card hero center" style={{ alignSelf: 'start' }}>
          <small style={{ position: 'relative', zIndex: 1 }}>Estimated monthly EMI</small><div className="big" style={{ position: 'relative', zIndex: 1 }}>{inr(emi)}</div>
          <dl className="kv" style={{ position: 'relative', zIndex: 1, textAlign: 'left' }}><dt>Interest rate</dt><dd>{rate}% p.a.</dd><dt>Total interest</dt><dd>{inr(emi * f.tenureMonths - f.amount)}</dd><dt>Total payable</dt><dd>{inr(emi * f.tenureMonths)}</dd></dl>
        </div>
      </div>
      <h3 className="mt" style={{ fontFamily: 'Sora' }}>My loans</h3>
      {!data.length ? <div className="card mt"><Empty icon="percent" title="No loans">Your applications will appear here.</Empty></div> :
        <div className="grid g2 mt">{data.map((l) => (
          <div key={l._id} className="card">
            <div className="row between"><b style={{ fontFamily: 'Sora' }}>{cap(l.type)} loan</b><Badge tone={statusTone(l.status)}>{l.status}</Badge></div>
            <div className="big" style={{ fontSize: '1.7rem', margin: '8px 0' }}>{inr(l.amount)}</div>
            <dl className="kv"><dt>EMI</dt><dd>{inr(l.emi)} × {l.tenureMonths}</dd><dt>Rate</dt><dd>{l.rate}%</dd><dt>Applied</dt><dd>{dt(l.createdAt, false)}</dd></dl>
            {l.status === 'approved' && <><div className="bar mt"><i style={{ width: (l.paidEmis / l.tenureMonths) * 100 + '%' }} /></div><small className="muted">{l.paidEmis}/{l.tenureMonths} EMIs paid</small>
              <button className="btn primary block mt" onClick={() => setPay(l)}>Pay EMI {inr(l.emi)}</button></>}
          </div>))}</div>}
      {pay && <Modal title="Pay EMI" onClose={() => { setPay(null); setPin(''); setErr(''); }}>
        <p className="center">Paying <b>{inr(pay.emi)}</b> from account {pay.account?.accountNumber}</p>{err && <div className="err mt">{err}</div>}
        <Field label="Transaction PIN"><PinInput value={pin} onChange={setPin} /></Field><button className="btn primary block" disabled={pin.length < 4 || busy} onClick={payEmi}>Confirm</button></Modal>}
    </>
  );
}
