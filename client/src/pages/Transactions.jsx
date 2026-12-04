import { useState } from 'react';
import api from '../api';
import { useFetch, inr, dt, cap, useForm, maskAcc } from '../utils';
import { Icon, Spinner, Modal, Empty, TxnRow, PageHead, Badge } from '../components/ui';

export function ReceiptModal({ t, onClose }) {
  return (
    <Modal title="Transaction receipt" onClose={onClose}>
      <div className="receipt">
        <div className="tick" style={t.type === 'debit' ? { background: 'rgba(123,97,255,.15)', color: 'var(--primary)' } : {}}><Icon name={t.type === 'credit' ? 'arrowDown' : 'arrowUp'} size={34} /></div>
        <div className="big" style={{ fontSize: '2rem' }}>{t.type === 'credit' ? '+' : '−'}{inr(t.amount, 2)}</div>
        <Badge tone="ok">Successful</Badge>
        <dl><div><dt>Description</dt><dd>{t.description}</dd></div><div><dt>Category</dt><dd>{cap(t.category)}</dd></div>
          {t.counterparty?.name && <div><dt>{t.type === 'credit' ? 'From' : 'To'}</dt><dd>{t.counterparty.name}<br /><small className="muted">{t.counterparty.accountNumber}</small></dd></div>}
          <div><dt>Account</dt><dd>{t.account?.accountNumber ? maskAcc(t.account.accountNumber) : '—'}</dd></div>
          <div><dt>Date & time</dt><dd>{dt(t.createdAt)}</dd></div><div><dt>Reference</dt><dd>{t.reference}</dd></div><div><dt>Balance after</dt><dd>{inr(t.balanceAfter, 2)}</dd></div></dl>
        <button className="btn ghost block mt" onClick={() => window.print()}><Icon name="print" size={16} /> Print / Save PDF</button>
      </div>
    </Modal>
  );
}

export default function Transactions() {
  const accs = useFetch(() => api.get('/accounts'));
  const [flt, bind, setFlt] = useForm({ account: '', type: '', category: '', from: '', to: '', q: '' });
  const [page, setPage] = useState(1); const [sel, setSel] = useState(null);
  const qs = new URLSearchParams({ ...Object.fromEntries(Object.entries(flt).filter(([, v]) => v)), page, limit: 10 }).toString();
  const { data, loading } = useFetch(() => api.get('/transactions?' + qs), [qs]);

  const exportCsv = async () => {
    const { data: csv } = await api.get('/transactions/export?' + qs, { responseType: 'blob' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(csv); a.download = 'Secure Bank-statement.csv'; a.click();
  };
  const reset = () => { setFlt({ account: '', type: '', category: '', from: '', to: '', q: '' }); setPage(1); };
  const onF = (k) => ({ ...bind(k), onChange: (e) => { bind(k).onChange(e); setPage(1); } });

  return (
    <>
      <PageHead title="Transactions" sub="Search, filter and download your statements"><button className="btn ghost" onClick={exportCsv}><Icon name="download" size={16} /> Export CSV</button></PageHead>
      <div className="card">
        <div className="filters">
          <div className="field"><span>Search</span><input placeholder="Description or ref…" {...onF('q')} /></div>
          <div className="field"><span>Account</span><select {...onF('account')}><option value="">All</option>{accs.data?.map((a) => <option key={a._id} value={a._id}>{a.type} {maskAcc(a.accountNumber)}</option>)}</select></div>
          <div className="field"><span>Type</span><select {...onF('type')}><option value="">All</option><option value="credit">Credit</option><option value="debit">Debit</option></select></div>
          <div className="field"><span>Category</span><select {...onF('category')}><option value="">All</option>{['deposit', 'withdraw', 'transfer', 'bill', 'loan', 'emi', 'fd', 'interest', 'refund'].map((c) => <option key={c} value={c}>{cap(c)}</option>)}</select></div>
          <div className="field"><span>From</span><input type="date" {...onF('from')} /></div>
          <div className="field"><span>To</span><input type="date" {...onF('to')} /></div>
        </div>
        <button className="btn ghost sm" onClick={reset}>Clear filters</button>
        <div className="mt">
          {loading ? <Spinner /> : data?.items.length ? data.items.map((t) => <TxnRow key={t._id} t={t} onClick={() => setSel(t)} />) : <Empty icon="search" title="No transactions found">Try changing the filters.</Empty>}
        </div>
        {data?.pages > 1 && <div className="pager"><button className="btn ghost sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>← Prev</button><span className="muted">Page {page} of {data.pages} · {data.total} records</span><button className="btn ghost sm" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>Next →</button></div>}
      </div>
      {sel && <ReceiptModal t={sel} onClose={() => setSel(null)} />}
    </>
  );
}
