import { Check, Copy, Printer, X } from 'lucide-react';
import { fdt, inr } from '../utils';
import { useUI } from '../context/UIContext';

export default function Receipt({ data, onClose }) {
  const { toast } = useUI();
  const failed = data.status === 'failed';
  const credit = data.type === 'credit';

  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal sm" onClick={(e) => e.stopPropagation()}>
        <button className="icon-btn modal-x no-print" onClick={onClose} aria-label="Close">
          <X size={18} />
        </button>
        <div className="print-area">
          <div className="center" style={{ marginTop: 8 }}>
            <div className="success-ring" style={failed ? { background: 'rgba(255,92,124,.14)', color: 'var(--rose)' } : undefined}>
              {failed ? <X size={40} /> : <Check size={42} strokeWidth={3} />}
            </div>
            <p className="muted" style={{ fontWeight: 600 }}>{data.title}</p>
            <div className={`receipt-amt ${credit ? 'credit' : ''}`}>
              {credit ? '+' : ''}
              {inr(data.amount)}
            </div>
            <p className="dim mt-s" style={{ fontSize: 13 }}>{fdt(data.date)}</p>
          </div>
          <div className="receipt-edge" />
          {data.rows.map(([k, v]) => (
            <div className="kv" key={k}>
              <span>{k}</span>
              <b>{v}</b>
            </div>
          ))}
          <div className="kv">
            <span>Reference ID</span>
            <b className="mono" style={{ fontSize: 13 }}>{data.reference}</b>
          </div>
          <div className="kv">
            <span>Status</span>
            <b>
              <span className={`badge ${data.status || 'success'}`}>{data.status || 'success'}</span>
            </b>
          </div>
          <p className="hint center mt-s">Secure Bank · Computer generated receipt</p>
        </div>
        <div className="row mt no-print">
          <button
            className="btn btn-ghost grow"
            onClick={() => {
              navigator.clipboard?.writeText(data.reference);
              toast('Reference ID copied', 'success');
            }}
          >
            <Copy size={16} /> Copy ID
          </button>
          <button className="btn btn-ghost grow" onClick={() => window.print()}>
            <Printer size={16} /> Print
          </button>
          <button className="btn btn-primary grow" onClick={onClose}>Done</button>
        </div>
      </div>
    </div>
  );
}
