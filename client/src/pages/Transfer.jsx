import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { useToast } from '../context/ToastContext';
import { useFetch, inr, useForm, dt } from '../utils';
import { Icon, Spinner, Modal, Field, PinInput, PageHead } from '../components/ui';

export default function Transfer() {
  const accs = useFetch(() => api.get('/accounts'));
  const bens = useFetch(() => api.get('/beneficiaries'));
  const toast = useToast();
  const [tab, setTab] = useState('saved');
  const [f, bind, setF] = useForm({ from: '', to: '', amount: '', remark: '' });
  const [holder, setHolder] = useState(null); const [lookErr, setLookErr] = useState('');
  const [confirm, setConfirm] = useState(false); const [pin, setPin] = useState(''); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);

  useEffect(() => { if (accs.data?.length && !f.from) setF((s) => ({ ...s, from: accs.data[0]._id })); }, [accs.data]); // eslint-disable-line
  useEffect(() => { // live account-number lookup
    setHolder(null); setLookErr('');
    if (!/^\d{12}$/.test(f.to)) return;
    api.get('/accounts/lookup/' + f.to).then((r) => setHolder(r.data)).catch((e) => setLookErr(e.message));
  }, [f.to]);

  if (accs.loading) return <Spinner />;
  const from = accs.data.find((a) => a._id === f.from);

  const review = (e) => {
    e.preventDefault(); setErr('');
    if (!holder) return toast.error('Select a valid receiver');
    if (+f.amount <= 0) return toast.error('Enter amount');
    if (from && +f.amount > from.balance) return toast.error('Insufficient balance in selected account');
    setConfirm(true);
  };
  const pay = async () => {
    setBusy(true); setErr('');
    try { const { data } = await api.post('/transfer', { fromAccount: f.from, toAccountNumber: f.to, amount: f.amount, remark: f.remark, pin }); setDone(data); setConfirm(false); accs.reload(); }
    catch (ex) { setErr(ex.message); setPin(''); } finally { setBusy(false); }
  };
  const again = () => { setDone(null); setPin(''); setF((s) => ({ ...s, to: '', amount: '', remark: '' })); };

  if (done) return (
    <div className="card receipt" style={{ maxWidth: 480, margin: '20px auto' }}>
      <div className="tick"><Icon name="check" size={38} /></div>
      <h2>Payment successful</h2><div className="big" style={{ fontSize: '2.2rem', margin: '8px 0' }}>{inr(done.amount, 2)}</div>
      <p className="muted">sent to {done.counterparty.name}</p>
      <dl><div><dt>Reference</dt><dd>{done.reference}</dd></div><div><dt>To account</dt><dd>{done.counterparty.accountNumber}</dd></div><div><dt>Date</dt><dd>{dt(done.createdAt)}</dd></div><div><dt>Balance after</dt><dd>{inr(done.balanceAfter, 2)}</dd></div></dl>
      <div className="row mt"><button className="btn ghost grow" onClick={() => window.print()}><Icon name="print" size={16} /> Print</button><button className="btn primary grow" onClick={again}>New transfer</button></div>
    </div>);

  return (
    <>
      <PageHead title="Send money" sub="Instant transfer to any Secure Bank account · Daily limit ₹2,00,000" />
      <div className="grid g-main">
        <form className="card" onSubmit={review}>
          <Field label="From account"><select {...bind('from')}>{accs.data.map((a) => <option key={a._id} value={a._id}>{a.type} · {a.accountNumber} — {inr(a.balance)}</option>)}</select></Field>
          <div className="tabs"><button type="button" className={tab === 'saved' ? 'on' : ''} onClick={() => setTab('saved')}>Saved payees</button><button type="button" className={tab === 'new' ? 'on' : ''} onClick={() => setTab('new')}>New account</button></div>
          {tab === 'saved' ? (
            bens.data?.length ? <div className="row wrap" style={{ marginBottom: 14 }}>{bens.data.map((b) => (
              <button type="button" key={b._id} onClick={() => setF((s) => ({ ...s, to: b.accountNumber }))} className={`biller ${f.to === b.accountNumber ? 'on' : ''}`} style={{ flexDirection: 'row', padding: '10px 14px' }}>
                <span className="avatar" style={{ width: 34, height: 34 }}>{b.name[0]}</span>{b.nickname || b.name}</button>))}</div>
              : <p className="muted" style={{ marginBottom: 14 }}>No saved payees. <Link to="/beneficiaries" style={{ color: 'var(--accent)' }}>Add one</Link> or use “New account”.</p>
          ) : <Field label="Receiver account number" hint="12 digit number"><input inputMode="numeric" maxLength={12} placeholder="5XXXXXXXXXXX" {...bind('to')} /></Field>}
          {holder && <div className="card row" style={{ padding: 14, marginBottom: 14, borderColor: 'var(--ok)' }}><span className="avatar">{holder.name[0]}</span><span><b>{holder.name}</b><br /><small className="muted">{holder.accountNumber} · {holder.ifsc}</small></span><Icon name="check" style={{ marginLeft: 'auto', color: 'var(--ok)' }} /></div>}
          {lookErr && <div className="err">{lookErr}</div>}
          <div className="form-row"><Field label="Amount (₹)"><input type="number" min="1" step="0.01" required {...bind('amount')} /></Field><Field label="Remark (optional)"><input maxLength={40} placeholder="Rent, dinner…" {...bind('remark')} /></Field></div>
          <div className="row wrap" style={{ marginBottom: 14 }}>{[500, 1000, 5000, 10000].map((n) => <button type="button" key={n} className="btn ghost sm" onClick={() => setF((s) => ({ ...s, amount: n }))}>+ {inr(n)}</button>)}</div>
          <button className="btn primary block">Review & pay</button>
        </form>
        <div className="card"><h3>Safe payments</h3><ul style={{ paddingLeft: 18, display: 'grid', gap: 10 }} className="muted"><li>Every transfer needs your 4-digit PIN</li><li>Receiver name is verified before you pay</li><li>Failed credits are auto-reversed</li><li>Secure Bank never asks for your PIN on call</li></ul></div>
      </div>
      {confirm && <Modal title="Confirm payment" onClose={() => { setConfirm(false); setPin(''); setErr(''); }}>
        <div className="center"><div className="big" style={{ fontSize: '2rem' }}>{inr(f.amount, 2)}</div><p className="muted">to <b style={{ color: 'var(--text)' }}>{holder?.name}</b> · {f.to}</p></div>
        {err && <div className="err mt">{err}</div>}
        <Field label="Enter your PIN"><PinInput value={pin} onChange={setPin} /></Field>
        <button className="btn primary block" disabled={pin.length < 4 || busy} onClick={pay}>{busy ? 'Processing…' : 'Pay now'}</button>
      </Modal>}
    </>
  );
}
