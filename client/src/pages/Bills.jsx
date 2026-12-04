import { useState } from 'react';
import api from '../api';
import { useToast } from '../context/ToastContext';
import { useFetch, inr } from '../utils';
import { Icon, Spinner, Modal, Field, PinInput, PageHead } from '../components/ui';

export default function Bills() {
  const billers = useFetch(() => api.get('/bills/billers'));
  const accs = useFetch(() => api.get('/accounts'));
  const toast = useToast();
  const [b, setB] = useState(null); const [f, setF] = useState({ consumer: '', amount: '', account: '' });
  const [pin, setPin] = useState(''); const [busy, setBusy] = useState(false); const [err, setErr] = useState('');
  const close = () => { setB(null); setPin(''); setErr(''); setF({ consumer: '', amount: '', account: '' }); };

  const pay = async (e) => {
    e.preventDefault(); setBusy(true); setErr('');
    try { const { data } = await api.post('/bills/pay', { biller: b.id, ...f, account: f.account || accs.data[0]._id, pin }); toast.success(`${b.name} bill paid · Ref ${data.reference}`); close(); }
    catch (ex) { setErr(ex.message); } finally { setBusy(false); }
  };
  if (billers.loading) return <Spinner />;
  return (
    <>
      <PageHead title="Pay bills" sub="Recharge and pay utilities in seconds" />
      <div className="biller-grid">{billers.data.map((x) => <button key={x.id} className="biller" onClick={() => setB(x)}><span className="ic"><Icon name={x.icon} /></span>{x.name}</button>)}</div>
      {b && <Modal title={b.name} onClose={close}>
        <form onSubmit={pay}>{err && <div className="err">{err}</div>}
          <Field label={b.hint}><input required autoFocus value={f.consumer} onChange={(e) => setF({ ...f, consumer: e.target.value })} /></Field>
          <Field label="Amount (₹)"><input type="number" min="1" required value={f.amount} onChange={(e) => setF({ ...f, amount: e.target.value })} /></Field>
          <Field label="Pay from"><select value={f.account} onChange={(e) => setF({ ...f, account: e.target.value })}>{accs.data?.map((a) => <option key={a._id} value={a._id}>{a.type} · {a.accountNumber} — {inr(a.balance)}</option>)}</select></Field>
          <Field label="Transaction PIN"><PinInput value={pin} onChange={setPin} /></Field>
          <button className="btn primary block" disabled={busy || pin.length < 4}>{busy ? 'Paying…' : 'Pay bill'}</button></form></Modal>}
    </>
  );
}
