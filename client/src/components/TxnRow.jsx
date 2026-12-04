import { ArrowLeftRight, Banknote, Landmark, PiggyBank, RotateCcw, Sparkles, Wallet, Zap } from 'lucide-react';
import { ftime, inr, txnToReceipt } from '../utils';
import { useUI } from '../context/UIContext';

const ICONS = {
  transfer: ArrowLeftRight, deposit: Wallet, withdrawal: Banknote, bill: Zap,
  loan: Landmark, emi: Landmark, fd: PiggyBank, bonus: Sparkles, refund: RotateCcw,
};

export default function TxnRow({ t, showTime = true }) {
  const { showReceipt, hideBal } = useUI();
  const I = ICONS[t.category] || ArrowLeftRight;
  const credit = t.type === 'credit';
  return (
    <div className="txn" onClick={() => showReceipt(txnToReceipt(t))}>
      <div className={`txn-ico ${t.type}`}>
        <I size={20} />
      </div>
      <div className="grow">
        <h4 style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{t.description}</h4>
        <small>
          {t.mode} · {t.category}
          {showTime && ` · ${ftime(t.createdAt)}`}
        </small>
      </div>
      <div>
        <div className={`amt ${credit ? 'credit' : ''}`}>
          {hideBal ? '₹ ••••' : `${credit ? '+' : '−'}${inr(t.amount)}`}
        </div>
        <small className="dim" style={{ display: 'block', textAlign: 'right', fontSize: 11.5 }}>
          {t.status !== 'success' ? t.status : ''}
        </small>
      </div>
    </div>
  );
}
