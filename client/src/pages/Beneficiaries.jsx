import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { useToast } from '../context/ToastContext';
import { useFetch, useForm } from '../utils';
import { Icon, Spinner, Modal, Field, PageHead, Empty } from '../components/ui';

export default function Beneficiaries() {
  const { data, loading, reload } = useFetch(() => api.get('/beneficiaries'));
  const toast = useToast(); const nav = useNavigate();
  const [open, setOpen] = useState(false); const [f, bind, setF] = useForm({ accountNumber: '', nickname: '' }); const [err, setErr] = useState('');
  const add = async (e) => {
    e.preventDefault(); setErr('');
    try { await api.post('/beneficiaries', f); toast.success('Payee added'); setOpen(false); setF({ accountNumber: '', nickname: '' }); reload(); } catch (ex) { setErr(ex.message); }
  };
  const del = async (b) => { if (!confirm(`Remove ${b.name}?`)) return; await api.delete('/beneficiaries/' + b._id); toast.info('Payee removed'); reload(); };
  if (loading) return <Spinner />;
  return (
    <>
      <PageHead title="Payees" sub="Your saved beneficiaries"><button className="btn primary" onClick={() => setOpen(true)}><Icon name="plus" size={17} /> Add payee</button></PageHead>
      {!data.length ? <div className="card"><Empty icon="users" title="No payees">Save people you pay often.</Empty></div> :
        <div className="grid g3">{data.map((b) => (
          <div className="card" key={b._id}><div className="row"><span className="avatar">{b.name[0]}</span><span className="grow"><b>{b.nickname || b.name}</b><br /><small className="muted">{b.name}</small></span></div>
            <p className="muted mt mono">{b.accountNumber}</p>
            <div className="row mt"><button className="btn primary sm grow" onClick={() => nav('/transfer')}>Send money</button><button className="btn danger sm" onClick={() => del(b)}><Icon name="trash" size={15} /></button></div></div>))}</div>}
      {open && <Modal title="Add payee" onClose={() => setOpen(false)}><form onSubmit={add}>{err && <div className="err">{err}</div>}
        <Field label="Account number"><input required maxLength={12} inputMode="numeric" {...bind('accountNumber')} /></Field>
        <Field label="Nickname (optional)"><input maxLength={20} {...bind('nickname')} /></Field><button className="btn primary block">Verify & save</button></form></Modal>}
    </>
  );
}
