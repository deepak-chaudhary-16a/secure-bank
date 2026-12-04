import { useState } from 'react';
import api from '../api';
import { useToast } from '../context/ToastContext';
import { useFetch, inr, maskAcc } from '../utils';
import { Icon, Spinner, Modal, Field, BankCard, PageHead, Empty, Badge, statusTone } from '../components/ui';

const Switch = ({ on, onClick }) => <button type="button" className={`switch ${on ? 'on' : ''}`} onClick={onClick} aria-pressed={on} />;

export default function Cards() {
  const { data, loading, reload } = useFetch(() => api.get('/cards'));
  const accs = useFetch(() => api.get('/accounts'));
  const toast = useToast();
  const [modal, setModal] = useState(false);
  const [f, setF] = useState({ type: 'debit', network: 'VISA', account: '' });
  const [busy, setBusy] = useState(false);

  const patch = async (c, body, msg) => { try { await api.patch('/cards/' + c._id, body); toast.success(msg); reload(); } catch (e) { toast.error(e.message); } };
  const apply = async (e) => {
    e.preventDefault(); setBusy(true);
    try { await api.post('/cards', { ...f, account: f.account || accs.data[0]._id }); toast.success('Card issued instantly 🎉'); setModal(false); reload(); }
    catch (ex) { toast.error(ex.message); } finally { setBusy(false); }
  };
  if (loading) return <Spinner />;
  return (
    <>
      <PageHead title="Cards" sub="Control every card from your pocket"><button className="btn primary" onClick={() => setModal(true)}><Icon name="plus" size={17} /> Get new card</button></PageHead>
      {!data.length ? <div className="card"><Empty icon="card" title="No cards yet">Request a debit or credit card instantly.</Empty></div> :
        <div className="grid g2">{data.map((c) => (
          <div key={c._id} className="card">
            <BankCard card={c} />
            <div className="row between mt"><span className="muted">Linked: {c.account?.type} {maskAcc(c.account?.accountNumber)}</span><Badge tone={statusTone(c.status)}>{c.status}</Badge></div>
            <div className="toggle"><span><b>{c.status === 'active' ? 'Card active' : 'Card blocked'}</b><small>Block instantly if lost or stolen</small></span><Switch on={c.status === 'active'} onClick={() => patch(c, { status: c.status === 'active' ? 'blocked' : 'active' }, c.status === 'active' ? 'Card blocked' : 'Card unblocked')} /></div>
            <div className="toggle"><span><b>Online payments</b><small>E-commerce & app transactions</small></span><Switch on={c.online} onClick={() => patch(c, { online: !c.online }, 'Online payments ' + (c.online ? 'off' : 'on'))} /></div>
            <div className="toggle"><span><b>International usage</b><small>Payments outside India</small></span><Switch on={c.international} onClick={() => patch(c, { international: !c.international }, 'International usage ' + (c.international ? 'off' : 'on'))} /></div>
            <div className="field" style={{ marginTop: 14, marginBottom: 0 }}><span>Spending limit: {inr(c.limit)}</span>
              <input type="range" min="1000" max="500000" step="1000" defaultValue={c.limit} onMouseUp={(e) => patch(c, { limit: +e.target.value }, 'Limit updated')} onTouchEnd={(e) => patch(c, { limit: +e.target.value }, 'Limit updated')} /></div>
          </div>))}</div>}
      {modal && <Modal title="Get a new card" onClose={() => setModal(false)}>
        <form onSubmit={apply}>
          <Field label="Card type"><select value={f.type} onChange={(e) => setF({ ...f, type: e.target.value })}><option value="debit">Debit card</option><option value="credit">Credit card (KYC required)</option></select></Field>
          <Field label="Network"><select value={f.network} onChange={(e) => setF({ ...f, network: e.target.value })}><option>VISA</option><option>MASTERCARD</option><option>RUPAY</option></select></Field>
          <Field label="Linked account"><select value={f.account} onChange={(e) => setF({ ...f, account: e.target.value })}>{accs.data?.map((a) => <option key={a._id} value={a._id}>{a.type} · {a.accountNumber}</option>)}</select></Field>
          <button className="btn primary block" disabled={busy}>{busy ? 'Issuing…' : 'Issue card'}</button>
        </form></Modal>}
    </>
  );
}
