import { useState } from 'react';
import api from '../api';
import { useToast } from '../context/ToastContext';
import { useFetch, inr, num, dt, cap } from '../utils';
import { Spinner, PageHead, Badge, statusTone, Empty } from '../components/ui';

export default function Admin() {
  const toast = useToast();
  const [tab, setTab] = useState('loans'); const [q, setQ] = useState('');
  const stats = useFetch(() => api.get('/admin/stats'));
  const users = useFetch(() => api.get('/admin/users?q=' + encodeURIComponent(q)), [q]);
  const loans = useFetch(() => api.get('/admin/loans'));
  const accs = useFetch(() => api.get('/admin/accounts'));
  const act = async (fn, msg, ...reloads) => { try { await fn(); toast.success(msg); [stats, ...reloads].forEach((r) => r.reload()); } catch (e) { toast.error(e.message); } };
  if (stats.loading) return <Spinner />;
  const s = stats.data;
  const pendingKyc = (users.data || []).filter((u) => u.kyc.status === 'pending');

  return (
    <>
      <PageHead title="Admin console" sub="Monitor customers, approve loans and verify KYC" />
      <div className="grid g4">
        {[['Customers', num(s.users)], ['Accounts', num(s.accounts)], ['Total deposits', inr(s.totalDeposits)], ['Transactions', num(s.txns)]].map(([l, v]) => <div key={l} className="card stat"><span>{l}</span><b>{v}</b></div>)}
      </div>
      <div className="tabs mt">{[['loans', `Loans (${s.pendingLoans})`], ['kyc', `KYC (${s.pendingKyc})`], ['users', 'Customers'], ['accounts', 'Accounts'], ['recent', 'Live activity']].map(([k, l]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>)}</div>
      <div className="card table-wrap">
        {tab === 'loans' && (loans.data?.length ? <table className="table"><thead><tr><th>Customer</th><th>Type</th><th>Amount</th><th>EMI</th><th>Status</th><th /></tr></thead><tbody>
          {loans.data.map((l) => <tr key={l._id}><td>{l.user?.name}<br /><small className="muted">{l.user?.email}</small></td><td>{cap(l.type)}</td><td>{inr(l.amount)}</td><td>{inr(l.emi)} × {l.tenureMonths}</td><td><Badge tone={statusTone(l.status)}>{l.status}</Badge></td>
            <td>{l.status === 'pending' && <div className="row"><button className="btn ok sm" onClick={() => act(() => api.patch(`/admin/loans/${l._id}/decision`, { status: 'approved' }), 'Loan approved & disbursed', loans)}>Approve</button><button className="btn danger sm" onClick={() => act(() => api.patch(`/admin/loans/${l._id}/decision`, { status: 'rejected' }), 'Loan rejected', loans)}>Reject</button></div>}</td></tr>)}</tbody></table> : <Empty icon="percent" title="No loan applications" />)}
        {tab === 'kyc' && (pendingKyc.length ? <table className="table"><thead><tr><th>Customer</th><th>PAN</th><th>Aadhaar</th><th>Submitted</th><th /></tr></thead><tbody>
          {pendingKyc.map((u) => <tr key={u._id}><td>{u.name}<br /><small className="muted">{u.email}</small></td><td>{u.kyc.pan}</td><td>{u.kyc.aadhaar}</td><td>{dt(u.kyc.submittedAt)}</td>
            <td><div className="row"><button className="btn ok sm" onClick={() => act(() => api.patch(`/admin/users/${u._id}/kyc`, { status: 'verified' }), 'KYC verified', users)}>Verify</button><button className="btn danger sm" onClick={() => act(() => api.patch(`/admin/users/${u._id}/kyc`, { status: 'rejected', note: 'Documents unclear' }), 'KYC rejected', users)}>Reject</button></div></td></tr>)}</tbody></table> : <Empty icon="shield" title="No pending KYC" />)}
        {tab === 'users' && <><input placeholder="Search by name or email…" value={q} onChange={(e) => setQ(e.target.value)} style={{ marginBottom: 14, maxWidth: 340 }} />
          <table className="table"><thead><tr><th>Name</th><th>Phone</th><th>KYC</th><th>Joined</th><th /></tr></thead><tbody>
            {users.data?.map((u) => <tr key={u._id}><td>{u.name}<br /><small className="muted">{u.email}</small></td><td>{u.phone}</td><td><Badge tone={statusTone(u.kyc.status)}>{u.kyc.status.replace('_', ' ')}</Badge></td><td>{dt(u.createdAt, false)}</td>
              <td><button className={`btn sm ${u.blocked ? 'ok' : 'danger'}`} onClick={() => act(() => api.patch(`/admin/users/${u._id}/block`, { blocked: !u.blocked }), u.blocked ? 'User unblocked' : 'User blocked', users)}>{u.blocked ? 'Unblock' : 'Block'}</button></td></tr>)}</tbody></table></>}
        {tab === 'accounts' && <table className="table"><thead><tr><th>Account</th><th>Owner</th><th>Type</th><th>Balance</th><th>Status</th><th /></tr></thead><tbody>
          {accs.data?.map((a) => <tr key={a._id}><td className="mono">{a.accountNumber}</td><td>{a.user?.name}</td><td>{cap(a.type)}</td><td>{inr(a.balance, 2)}</td><td><Badge tone={statusTone(a.status)}>{a.status}</Badge></td>
            <td><button className="btn ghost sm" onClick={() => act(() => api.patch(`/admin/accounts/${a._id}/status`, { status: a.status === 'active' ? 'frozen' : 'active' }), 'Account updated', accs)}>{a.status === 'active' ? 'Freeze' : 'Unfreeze'}</button></td></tr>)}</tbody></table>}
        {tab === 'recent' && <table className="table"><thead><tr><th>When</th><th>Customer</th><th>Description</th><th>Amount</th></tr></thead><tbody>
          {s.recent.map((t) => <tr key={t._id}><td>{dt(t.createdAt)}</td><td>{t.user?.name}</td><td>{t.description}</td><td style={{ color: t.type === 'credit' ? 'var(--ok)' : undefined }}>{t.type === 'credit' ? '+' : '−'}{inr(t.amount, 2)}</td></tr>)}</tbody></table>}
      </div>
    </>
  );
}
