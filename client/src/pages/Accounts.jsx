import { useState } from 'react';
import api from '../api';
import { useToast } from '../context/ToastContext';
import { useFetch, inr, useForm, dt } from '../utils';
import { Icon, Spinner, Modal, Field, PinInput, PageHead, Badge, statusTone } from '../components/ui';

export default function Accounts() {
  const { data, loading, reload } = useFetch(() => api.get('/accounts'));
  const toast = useToast();
  const [modal, setModal] = useState(null); // {kind, acc}
  const [f, bind, setF] = useForm({ amount: '', note: '' });
  const [pin, setPin] = useState(''); const [busy, setBusy] = useState(false); const [err, setErr] = useState('');
  const [type, setType] = useState('savings');
  const close = () => { setModal(null); setF({ amount: '', note: '' }); setPin(''); setErr(''); };

  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setErr('');
    try {
      if (modal.kind === 'open') await api.post('/accounts', { type });
      else await api.post(`/accounts/${modal.acc._id}/${modal.kind}`, { amount: f.amount, note: f.note, pin });
      toast.success(modal.kind === 'open' ? 'New account opened' : modal.kind === 'deposit' ? 'Money added' : 'Withdrawal successful');
      close(); reload();
    } catch (ex) { setErr(ex.message); } finally { setBusy(false); }
  };
  const copy = (t) => { navigator.clipboard?.writeText(t); toast.info('Copied ' + t); };

  if (loading) return <Spinner />;
  return (
    <>
      <PageHead title="My accounts" sub="Savings and current accounts with instant access"><button className="btn primary" onClick={() => setModal({ kind: 'open' })}><Icon name="plus" size={17} /> Open new account</button></PageHead>
      <div className="grid g2">
        {data.map((a) => (
          <div key={a._id} className="card acc">
            <div className="row between"><Badge tone="muted">{a.type} account</Badge><Badge tone={statusTone(a.status)}>{a.status}</Badge></div>
            <div className="bal">{inr(a.balance, 2)}</div>
            <small className="muted">Available balance</small>
            <dl className="kv mt">
              <dt>Account number</dt><dd>{a.accountNumber} <button className="btn ghost sm" onClick={() => copy(a.accountNumber)}><Icon name="copy" size={13} /></button></dd>
              <dt>IFSC</dt><dd>{a.ifsc}</dd><dt>Branch</dt><dd>{a.branch}</dd><dt>Opened</dt><dd>{dt(a.createdAt, false)}</dd>
            </dl>
            <div className="row mt wrap"><button className="btn primary sm" onClick={() => setModal({ kind: 'deposit', acc: a })}><Icon name="arrowDown" size={15} /> Add money</button>
              <button className="btn ghost sm" onClick={() => setModal({ kind: 'withdraw', acc: a })}><Icon name="arrowUp" size={15} /> Withdraw</button></div>
          </div>))}
      </div>
      {modal && (
        <Modal title={modal.kind === 'open' ? 'Open new account' : modal.kind === 'deposit' ? 'Add money' : 'Withdraw cash'} onClose={close}>
          <form onSubmit={submit}>
            {err && <div className="err">{err}</div>}
            {modal.kind === 'open' ? (
              <Field label="Account type"><select value={type} onChange={(e) => setType(e.target.value)}><option value="savings">Savings — 3.5% interest, personal use</option><option value="current">Current — for business, unlimited transactions</option></select></Field>
            ) : <>
              <Field label="Amount (₹)" hint={modal.kind === 'deposit' ? 'Max ₹5,00,000 per deposit' : 'Max ₹50,000 per withdrawal'}><input type="number" min="1" step="0.01" required autoFocus {...bind('amount')} /></Field>
              <Field label="Note (optional)"><input maxLength={60} {...bind('note')} /></Field>
              {modal.kind === 'withdraw' && <Field label="Transaction PIN"><PinInput value={pin} onChange={setPin} /></Field>}
            </>}
            <button className="btn primary block" disabled={busy || (modal.kind === 'withdraw' && pin.length < 4)}>{busy ? 'Please wait…' : 'Confirm'}</button>
          </form>
        </Modal>)}
    </>
  );
}
