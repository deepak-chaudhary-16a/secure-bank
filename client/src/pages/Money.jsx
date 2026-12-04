import { useState } from 'react';
import { Banknote, CreditCard, Globe, Plus, Smartphone } from 'lucide-react';
import api, { errMsg } from '../api';
import { useAuth } from '../context/AuthContext';
import { useUI } from '../context/UIContext';
import { PageHead, Spinner } from '../components/ui';
import { inr, inr0, txnToReceipt } from '../utils';

const METHODS = [['UPI', Smartphone, 'UPI / QR'], ['Debit Card', CreditCard, 'Debit card'], ['Net Banking', Globe, 'Net banking']];

export default function Money() {
  const { user, refresh } = useAuth();
  const { toast, askPin, showReceipt } = useUI();
  const [tab, setTab] = useState('add');
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState('UPI');
  const [busy, setBusy] = useState(false);
  const amt = Number(amount) || 0;

  const submit = async (e) => {
    e.preventDefault();
    if (!(amt > 0)) return toast('Enter a valid amount', 'error');
    let body;
    if (tab === 'add') {
      body = { amount: amt, method };
    } else {
      if (amt < 100) return toast('Minimum withdrawal is ₹100', 'error');
      if (amt > user.balance) return toast('Insufficient balance', 'error');
      const pin = await askPin('Authorize withdrawal', `Withdraw ${inr(amt)} from ATM`);
      if (!pin) return;
      body = { amount: amt, pin };
    }
    setBusy(true);
    try {
      const { data } = await api.post(tab === 'add' ? '/transactions/deposit' : '/transactions/withdraw', body);
      await refresh();
      showReceipt(txnToReceipt(data.transaction));
      setAmount('');
    } catch (e2) {
      toast(errMsg(e2), 'error');
    } finally {
      setBusy(false);
    }
  };

  const chips = tab === 'add' ? [500, 1000, 5000, 10000, 25000] : [500, 1000, 2000, 5000, 10000];

  return (
    <>
      <PageHead title="Add / Withdraw" sub="Top up your account or withdraw cash from Secure Bank ATMs.">
        <div className="tabs">
          <button className={`tab ${tab === 'add' ? 'on' : ''}`} onClick={() => setTab('add')}><Plus size={16} /> Add money</button>
          <button className={`tab ${tab === 'out' ? 'on' : ''}`} onClick={() => setTab('out')}><Banknote size={16} /> Withdraw cash</button>
        </div>
      </PageHead>

      <div className="bento">
        <form className="card s7" onSubmit={submit}>
          <div className="card-title">{tab === 'add' ? 'Add money to your account' : 'Withdraw cash (ATM)'}</div>
          <div className="field">
            <label className="label">Amount</label>
            <div className="amount-wrap">
              <input className="input amount-input" inputMode="decimal" placeholder="0" value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^\d.]/g, ''))} />
            </div>
            <div className="chips">{chips.map((v) => <button type="button" key={v} className="chip" onClick={() => setAmount(String(v))}>{inr0(v)}</button>)}</div>
          </div>

          {tab === 'add' && (
            <div className="field">
              <label className="label">Payment method</label>
              <div className="grid g3" style={{ gap: 10 }}>
                {METHODS.map(([m, I, l]) => (
                  <button type="button" key={m} className={`cat-opt ${method === m ? 'on' : ''}`} onClick={() => setMethod(m)}><I size={22} />{l}</button>
                ))}
              </div>
            </div>
          )}

          <button className="btn btn-primary btn-block btn-lg" disabled={busy}>
            {busy ? <Spinner /> : tab === 'add' ? `Add ${amt ? inr(amt) : 'money'}` : `Withdraw ${amt ? inr(amt) : ''}`}
          </button>
          <p className="hint mt-s">
            {tab === 'add' ? 'Demo mode: money is credited instantly without a real payment gateway. Max ₹1,00,000 per top-up.' : 'Limits: ₹100 – ₹25,000 per withdrawal. PIN required.'}
          </p>
        </form>

        <div className="card balance-card glow s5">
          <span className="label" style={{ position: 'relative', zIndex: 1 }}>Current balance</span>
          <div style={{ font: '800 38px var(--font-h)', letterSpacing: '-.03em', margin: '6px 0 16px', position: 'relative', zIndex: 1 }}>{inr(user.balance)}</div>
          <div className="kv" style={{ position: 'relative', zIndex: 1 }}><span>{tab === 'add' ? 'After top-up' : 'After withdrawal'}</span>
            <b>{inr(tab === 'add' ? user.balance + amt : Math.max(0, user.balance - amt))}</b></div>
          <div className="kv" style={{ position: 'relative', zIndex: 1 }}><span>Account</span><b className="mono">{user.accountNumber}</b></div>
          <div className="kv" style={{ position: 'relative', zIndex: 1 }}><span>IFSC</span><b className="mono">{user.ifsc}</b></div>
        </div>
      </div>
    </>
  );
}
