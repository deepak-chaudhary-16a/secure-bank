import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { useFetch, inr, maskAcc, dt } from '../utils';
import { Icon, Spinner, CountUp, TxnRow, Empty, BankCard, Badge, statusTone } from '../components/ui';
import { CashflowChart, Donut } from '../components/charts';
import { ReceiptModal } from './Transactions';

export default function Dashboard() {
  const { user } = useAuth();
  const acc = useFetch(() => api.get('/accounts'));
  const txn = useFetch(() => api.get('/transactions?limit=6'));
  const sum = useFetch(() => api.get('/transactions/summary'));
  const cards = useFetch(() => api.get('/cards'));
  const loans = useFetch(() => api.get('/loans'));
  const fds = useFetch(() => api.get('/deposits'));
  const [sel, setSel] = useState(null);
  const [hide, setHide] = useState(false);

  if (acc.loading) return <Spinner />;
  const accounts = acc.data || [];
  const total = accounts.reduce((s, a) => s + a.balance, 0);
  const invested = (fds.data || []).filter((f) => f.status === 'active').reduce((s, f) => s + f.principal, 0);
  const activeLoans = (loans.data || []).filter((l) => l.status === 'approved');
  const thisMonth = sum.data?.months?.[5] || { income: 0, expense: 0 };

  return (
    <div className="grid">
      {user.kyc.status !== 'verified' && (
        <Link to="/profile" className="card row between" style={{ borderColor: 'var(--warn)' }}>
          <span className="row"><Icon name="shield" /><span><b>{user.kyc.status === 'pending' ? 'KYC under review' : 'Complete your KYC'}</b><br /><small className="muted">Unlock loans, credit cards and higher limits.</small></span></span><Icon name="arrowRight" />
        </Link>)}
      <div className="grid g-main">
        <div className="card hero">
          <div className="row between" style={{ position: 'relative', zIndex: 1 }}><small>Total balance</small>
            <button className="icon-btn" style={{ background: 'rgba(255,255,255,.18)', border: 0 }} onClick={() => setHide(!hide)}><Icon name={hide ? 'eyeOff' : 'eye'} size={17} /></button></div>
          <div className="big" style={{ position: 'relative', zIndex: 1 }}>{hide ? '₹ ••••••' : <CountUp value={total} />}</div>
          <div className="chips">{accounts.map((a) => <span key={a._id} className="chip-acc">{a.type} {maskAcc(a.accountNumber)}</span>)}</div>
          <div className="quick">
            <Link to="/transfer"><Icon name="send" />Send</Link><Link to="/accounts"><Icon name="plus" />Add money</Link>
            <Link to="/bills"><Icon name="receipt" />Pay bills</Link><Link to="/deposits"><Icon name="clock" />Invest</Link>
          </div>
        </div>
        <div className="grid stat-grid">
          <div className="card stat"><span>Income · this month</span><b style={{ color: 'var(--ok)' }}>{inr(thisMonth.income)}</b><div className="bar"><i style={{ width: '70%' }} /></div></div>
          <div className="card stat"><span>Spent · this month</span><b>{inr(thisMonth.expense)}</b><div className="bar"><i style={{ width: Math.min(100, thisMonth.income ? (thisMonth.expense / thisMonth.income) * 100 : 0) + '%' }} /></div></div>
          <div className="card stat"><span>Fixed deposits</span><b>{inr(invested)}</b><Link to="/deposits" className="muted">View all →</Link></div>
          <div className="card stat"><span>Active loans</span><b>{activeLoans.length}</b><Link to="/loans" className="muted">EMI {inr(activeLoans.reduce((s, l) => s + l.emi, 0))}/mo</Link></div>
        </div>
      </div>

      <div className="grid g-main">
        <div className="card"><h3>Cash flow <small className="muted">last 6 months</small></h3>{sum.data ? <CashflowChart months={sum.data.months} /> : <Spinner />}</div>
        <div className="card"><h3>Where your money goes</h3>{sum.data ? <Donut data={sum.data.categories} /> : <Spinner />}</div>
      </div>

      <div className="grid g-main">
        <div className="card">
          <h3>Recent transactions <Link to="/transactions" className="btn ghost sm">View all</Link></h3>
          {txn.loading ? <Spinner /> : txn.data?.items.length ? txn.data.items.map((t) => <TxnRow key={t._id} t={t} onClick={() => setSel(t)} />) :
            <Empty icon="list" title="No transactions yet">Add money to your account to get started.</Empty>}
        </div>
        <div className="grid" style={{ alignContent: 'start' }}>
          {cards.data?.[0] ? <div><BankCard card={cards.data[0]} compact /><Link to="/cards" className="btn ghost block mt">Manage cards</Link></div> : null}
          <div className="card"><h3>Your accounts</h3>
            {accounts.map((a) => <div key={a._id} className="row between" style={{ padding: '10px 0', borderTop: '1px solid var(--border)' }}>
              <span><b style={{ textTransform: 'capitalize' }}>{a.type}</b><br /><small className="muted">{a.accountNumber}</small></span>
              <span style={{ textAlign: 'right' }}><b>{hide ? '••••' : inr(a.balance)}</b><br /><Badge tone={statusTone(a.status)}>{a.status}</Badge></span></div>)}
          </div>
        </div>
      </div>
      {sel && <ReceiptModal t={sel} onClose={() => setSel(null)} />}
    </div>
  );
}
