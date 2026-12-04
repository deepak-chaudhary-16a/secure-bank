import { useState } from 'react';
import { ChevronDown, Clock, Mail, MessageSquare, Phone, ShieldAlert } from 'lucide-react';
import { useUI } from '../context/UIContext';
import { PageHead } from '../components/ui';

const FAQ = [
  ['How do I send money to another bank?', 'Go to Send Money → choose “Other bank”, enter the account number, name and IFSC, pick IMPS/NEFT/RTGS and authorise with your PIN.'],
  ['I forgot my transaction PIN. What now?', 'Open Profile → Security. You can set a new PIN by entering your current one. If you are locked out, wait 15 minutes and try again.'],
  ['How do I freeze a lost card?', 'Open Cards, select the card and tap Freeze. Freezing is instant and reversible. Use “Block card” for permanent closure.'],
  ['When is my loan EMI due?', 'Each approved loan shows its next due date on the Loans page. You can pay the EMI early any time from the same screen.'],
  ['What happens when my FD matures?', 'The maturity amount is automatically credited to your account and you get a notification when you open the app.'],
  ['Are there any charges?', 'Secure Bank is free: no account fees, no transfer charges and no bill-payment fees in this demo.'],
];

export default function Support() {
  const { toast } = useUI();
  const [open, setOpen] = useState(0);
  const [f, setF] = useState({ subject: '', message: '' });

  const send = (e) => {
    e.preventDefault();
    toast(`Ticket #NB${Math.floor(Math.random() * 90000 + 10000)} raised. We’ll reply within 24 hours.`, 'success');
    setF({ subject: '', message: '' });
  };

  return (
    <>
      <PageHead title="Help & support" sub="We’re here for you — 24×7." />
      <div className="grid g3 mb">
        {[[Phone, 'Call us', '1800-NOVA-BANK (toll free)'], [Mail, 'Email', 'support@Secure Bank.demo'], [Clock, 'Hours', 'Mon–Sun · 24×7 support']].map(([I, t, s]) => (
          <div className="card row" key={t}><div className="avatar" style={{ background: 'var(--grad-soft)', color: 'var(--mint)' }}><I size={20} /></div><div><b>{t}</b><br /><small className="muted">{s}</small></div></div>
        ))}
      </div>

      <div className="bento">
        <div className="card s7">
          <div className="card-title">Frequently asked questions</div>
          <div className="col" style={{ gap: 10 }}>
            {FAQ.map(([q, a], i) => (
              <div className="faq-item" key={q}>
                <button className="faq-q" style={{ fontSize: 15 }} onClick={() => setOpen(open === i ? -1 : i)}>
                  {q}<ChevronDown size={18} style={{ transform: open === i ? 'rotate(180deg)' : 'none', transition: '.25s', flex: 'none' }} />
                </button>
                {open === i && <div className="faq-a">{a}</div>}
              </div>
            ))}
          </div>
        </div>

        <div className="s5 col" style={{ gap: 18 }}>
          <form className="card" onSubmit={send}>
            <div className="card-title"><span className="row"><MessageSquare size={18} color="var(--violet-2)" /> Raise a ticket</span></div>
            <div className="field"><label className="label">Subject</label><input className="input" value={f.subject} onChange={(e) => setF({ ...f, subject: e.target.value })} required /></div>
            <div className="field"><label className="label">Message</label><textarea className="input" rows={4} value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} required style={{ resize: 'vertical' }} /></div>
            <button className="btn btn-primary btn-block">Submit ticket</button>
          </form>
          <div className="card" style={{ borderColor: 'rgba(255,181,71,.4)' }}>
            <div className="row" style={{ alignItems: 'flex-start' }}>
              <ShieldAlert size={24} color="var(--amber)" style={{ flex: 'none' }} />
              <div><b>Stay safe from fraud</b><p className="muted" style={{ fontSize: 14, marginTop: 4 }}>Secure Bank will never ask for your PIN, password or OTP — by call, SMS or email. If someone does, hang up and freeze your card from the Cards page.</p></div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
