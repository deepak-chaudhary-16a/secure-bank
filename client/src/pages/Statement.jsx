import { useEffect, useState } from 'react';
import { Download, Printer } from 'lucide-react';
import api, { errMsg } from '../api';
import { useAuth } from '../context/AuthContext';
import { useUI } from '../context/UIContext';
import { Logo, PageHead, Skeleton } from '../components/ui';
import { fdate, fdt, inr } from '../utils';

const iso = (d) => d.toISOString().slice(0, 10);

export default function Statement() {
  const { user } = useAuth();
  const { toast } = useUI();
  const [from, setFrom] = useState(iso(new Date(Date.now() - 30 * 864e5)));
  const [to, setTo] = useState(iso(new Date()));
  const [data, setData] = useState(null);

  useEffect(() => {
    setData(null);
    api.get('/transactions', { params: { from, to, limit: 500 } })
      .then((r) => setData(r.data))
      .catch((e) => toast(errMsg(e), 'error'));
  }, [from, to, toast]);

  const preset = (days) => { setFrom(iso(new Date(Date.now() - days * 864e5))); setTo(iso(new Date())); };

  const csv = async () => {
    try {
      const r = await api.get('/transactions/export/csv', { params: { from, to }, responseType: 'blob' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(r.data);
      a.download = `Secure Bank-statement-${from}-to-${to}.csv`;
      a.click();
    } catch (e) { toast(errMsg(e), 'error'); }
  };

  const rows = data ? [...data.items].reverse() : [];

  return (
    <>
      <PageHead title="Account statement" sub="Generate, print or download your statement for any period.">
        <button className="btn btn-ghost" onClick={csv}><Download size={16} /> CSV</button>
        <button className="btn btn-primary" onClick={() => window.print()}><Printer size={16} /> Print / Save PDF</button>
      </PageHead>

      <div className="card mb no-print">
        <div className="row wrap" style={{ gap: 14 }}>
          <div className="field" style={{ margin: 0 }}><label className="label">From</label><input type="date" className="input" value={from} max={to} onChange={(e) => setFrom(e.target.value)} /></div>
          <div className="field" style={{ margin: 0 }}><label className="label">To</label><input type="date" className="input" value={to} min={from} max={iso(new Date())} onChange={(e) => setTo(e.target.value)} /></div>
          <div className="chips" style={{ alignSelf: 'flex-end', paddingBottom: 4 }}>
            {[[7, '7 days'], [30, '30 days'], [90, '3 months'], [180, '6 months']].map(([d, l]) => <button key={l} className="chip" onClick={() => preset(d)}>{l}</button>)}
          </div>
        </div>
      </div>

      <div className="card print-area">
        <div className="statement-head">
          <div><Logo /><p className="muted mt-s" style={{ fontSize: 13 }}>Secure Bank Digital Main Branch · IFSC {user.ifsc}</p></div>
          <div style={{ textAlign: 'right' }}>
            <h3 style={{ fontSize: 20 }}>Statement of Account</h3>
            <p className="muted" style={{ fontSize: 13.5 }}>{fdate(from)} – {fdate(to)}</p>
            <p className="dim" style={{ fontSize: 12 }}>Generated {fdt(new Date())}</p>
          </div>
        </div>
        <div className="grid g3 mb" style={{ gap: 12 }}>
          <div><small className="dim">Account holder</small><div style={{ fontWeight: 700 }}>{user.name}</div></div>
          <div><small className="dim">Account number</small><div className="mono" style={{ fontWeight: 600 }}>{user.accountNumber}</div></div>
          <div><small className="dim">Account type</small><div style={{ fontWeight: 700, textTransform: 'capitalize' }}>{user.accountType}</div></div>
        </div>

        {!data ? <Skeleton h={200} /> : (
          <>
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>Date</th><th>Description</th><th>Ref</th><th style={{ textAlign: 'right' }}>Debit</th><th style={{ textAlign: 'right' }}>Credit</th><th style={{ textAlign: 'right' }}>Balance</th></tr></thead>
                <tbody>
                  {rows.length === 0 && <tr><td colSpan={6} className="center dim" style={{ padding: 40 }}>No transactions in this period.</td></tr>}
                  {rows.map((t) => (
                    <tr key={t._id}>
                      <td style={{ whiteSpace: 'nowrap' }}>{fdate(t.createdAt)}</td>
                      <td>{t.description}</td>
                      <td className="mono dim" style={{ fontSize: 12 }}>{t.reference}</td>
                      <td style={{ textAlign: 'right' }}>{t.type === 'debit' ? inr(t.amount) : ''}</td>
                      <td style={{ textAlign: 'right' }} className="credit">{t.type === 'credit' ? inr(t.amount) : ''}</td>
                      <td style={{ textAlign: 'right', fontWeight: 600 }}>{inr(t.balanceAfter)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="row between wrap mt" style={{ borderTop: '2px solid var(--border)', paddingTop: 16 }}>
              <div><small className="dim">Total debits</small><div style={{ font: '700 18px var(--font-h)' }}>{inr(data.debits)}</div></div>
              <div><small className="dim">Total credits</small><div className="credit" style={{ font: '700 18px var(--font-h)' }}>{inr(data.credits)}</div></div>
              <div><small className="dim">Closing balance</small><div style={{ font: '700 18px var(--font-h)' }}>{inr(user.balance)}</div></div>
            </div>
            {data.total > 500 && <p className="hint mt-s">Showing the latest 500 of {data.total} transactions. Narrow the date range for a full view.</p>}
            <p className="hint center mt">This is a computer-generated statement and does not require a signature.</p>
          </>
        )}
      </div>
    </>
  );
}
