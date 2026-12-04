import { useState } from 'react';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useForm, dt } from '../utils';
import { Icon, Field, PinInput, PageHead, Badge, statusTone } from '../components/ui';

export default function Profile() {
  const { user, setUser, refresh } = useAuth(); const toast = useToast();
  const [p, bindP] = useForm({ name: user.name, phone: user.phone, address: user.address || '' });
  const [pw, bindPw, setPw] = useForm({ current: '', next: '' });
  const [pins, setPins] = useState({ current: '', next: '' });
  const [kyc, bindK] = useForm({ pan: '', aadhaar: '' });
  const run = async (fn, ok) => { try { await fn(); toast.success(ok); await refresh(); } catch (e) { toast.error(e.message); } };

  return (
    <>
      <PageHead title="Profile & security" sub="Manage your identity and protect your account" />
      <div className="grid g2">
        <form className="card" onSubmit={(e) => { e.preventDefault(); run(async () => setUser((await api.put('/auth/profile', p)).data.user), 'Profile updated'); }}>
          <h3>Personal details</h3>
          <div className="row" style={{ marginBottom: 18 }}><div className="avatar" style={{ width: 60, height: 60, fontSize: '1.5rem' }}>{user.name[0]}</div><div><b>{user.email}</b><br /><small className="muted">Member since {dt(user.createdAt, false)}</small></div></div>
          <Field label="Full name"><input {...bindP('name')} /></Field><Field label="Mobile"><input {...bindP('phone')} maxLength={10} /></Field><Field label="Address"><input {...bindP('address')} /></Field>
          <button className="btn primary">Save changes</button>
        </form>
        <div className="card">
          <h3>KYC verification <Badge tone={statusTone(user.kyc.status)}>{user.kyc.status.replace('_', ' ')}</Badge></h3>
          {user.kyc.status === 'verified' ? <p className="muted">✅ Your identity is verified (PAN {user.kyc.pan}). Loans and credit cards are unlocked.</p> :
            user.kyc.status === 'pending' ? <p className="muted">⏳ Documents submitted on {dt(user.kyc.submittedAt)}. Our team is reviewing them.</p> :
              <form onSubmit={(e) => { e.preventDefault(); run(() => api.post('/auth/kyc', kyc), 'KYC submitted for review'); }}>
                {user.kyc.status === 'rejected' && <div className="err">Rejected{user.kyc.note ? ': ' + user.kyc.note : ''}. Please resubmit.</div>}
                <Field label="PAN number"><input placeholder="ABCDE1234F" maxLength={10} style={{ textTransform: 'uppercase' }} {...bindK('pan')} /></Field>
                <Field label="Aadhaar number"><input inputMode="numeric" placeholder="12 digit number" maxLength={12} {...bindK('aadhaar')} /></Field>
                <button className="btn primary">Submit for verification</button></form>}
        </div>
        <form className="card" onSubmit={(e) => { e.preventDefault(); run(async () => { await api.put('/auth/password', pw); setPw({ current: '', next: '' }); }, 'Password changed'); }}>
          <h3><span className="row"><Icon name="lock" size={18} /> Change password</span></h3>
          <Field label="Current password"><input type="password" required {...bindPw('current')} /></Field><Field label="New password"><input type="password" required minLength={6} {...bindPw('next')} /></Field>
          <button className="btn ghost">Update password</button>
        </form>
        <form className="card" onSubmit={(e) => { e.preventDefault(); run(async () => { await api.put('/auth/pin', pins); setPins({ current: '', next: '' }); }, 'PIN changed'); }}>
          <h3><span className="row"><Icon name="shield" size={18} /> Change transaction PIN</span></h3>
          <Field label="Current PIN"><PinInput value={pins.current} onChange={(v) => setPins({ ...pins, current: v })} /></Field>
          <Field label="New PIN"><PinInput value={pins.next} onChange={(v) => setPins({ ...pins, next: v })} /></Field>
          <button className="btn ghost" disabled={pins.current.length < 4 || pins.next.length < 4}>Update PIN</button>
        </form>
      </div>
    </>
  );
}
