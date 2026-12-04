import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell, Calculator, CreditCard, FileText, Landmark, LayoutDashboard, LifeBuoy, LogOut, Moon, PiggyBank,
  Search, Send, User, Users, Wallet, Zap, History, ShieldCheck,
} from 'lucide-react';
import { useUI } from '../context/UIContext';
import { useAuth } from '../context/AuthContext';

export default function CommandPalette({ onClose }) {
  const nav = useNavigate();
  const { theme, setTheme } = useUI();
  const { user, logout } = useAuth();
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(0);
  const inputRef = useRef(null);

  const items = useMemo(() => {
    const go = (p) => () => nav(p);
    const list = [
      { label: 'Dashboard', hint: 'Go to', icon: LayoutDashboard, run: go('/app') },
      { label: 'Send money', hint: 'Action', icon: Send, run: go('/app/transfer') },
      { label: 'Add money', hint: 'Action', icon: Wallet, run: go('/app/money') },
      { label: 'Pay bills & recharge', hint: 'Action', icon: Zap, run: go('/app/bills') },
      { label: 'Transactions', hint: 'Go to', icon: History, run: go('/app/transactions') },
      { label: 'Beneficiaries', hint: 'Go to', icon: Users, run: go('/app/beneficiaries') },
      { label: 'Cards', hint: 'Go to', icon: CreditCard, run: go('/app/cards') },
      { label: 'Loans & EMI calculator', hint: 'Go to', icon: Landmark, run: go('/app/loans') },
      { label: 'Fixed deposits', hint: 'Go to', icon: PiggyBank, run: go('/app/deposits') },
      { label: 'Account statement', hint: 'Go to', icon: FileText, run: go('/app/statement') },
      { label: 'Notifications', hint: 'Go to', icon: Bell, run: go('/app/notifications') },
      { label: 'Profile & security', hint: 'Go to', icon: User, run: go('/app/profile') },
      { label: 'Help & support', hint: 'Go to', icon: LifeBuoy, run: go('/app/support') },
      { label: 'Calculate EMI', hint: 'Tool', icon: Calculator, run: go('/app/loans?tab=calc') },
      { label: `Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`, hint: 'Toggle', icon: Moon, run: () => setTheme(theme === 'dark' ? 'light' : 'dark') },
      { label: 'Log out', hint: 'Account', icon: LogOut, run: () => { logout(); nav('/login'); } },
    ];
    if (user?.role === 'admin') list.unshift({ label: 'Admin console', hint: 'Go to', icon: ShieldCheck, run: go('/app/admin') });
    return list;
  }, [nav, theme, setTheme, logout, user]);

  const filtered = items.filter((i) => i.label.toLowerCase().includes(q.toLowerCase()));

  useEffect(() => inputRef.current?.focus(), []);
  useEffect(() => setSel(0), [q]);

  const exec = (i) => {
    if (!i) return;
    onClose();
    i.run();
  };

  const onKey = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(s + 1, filtered.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(s - 1, 0)); }
    else if (e.key === 'Enter') exec(filtered[sel]);
    else if (e.key === 'Escape') onClose();
  };

  return (
    <div className="overlay" style={{ alignItems: 'start' }} onClick={onClose}>
      <div className="cmd" onClick={(e) => e.stopPropagation()}>
        <div style={{ position: 'relative' }}>
          <input
            ref={inputRef} className="cmd-input" placeholder="Type a command or search…  (send, cards, loans)"
            value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={onKey}
          />
        </div>
        <div className="cmd-list">
          {filtered.length === 0 && <div className="empty" style={{ padding: 28 }}><Search size={30} /><p>No matches</p></div>}
          {filtered.map((i, idx) => (
            <div key={i.label} className={`cmd-item ${idx === sel ? 'sel' : ''}`} onMouseEnter={() => setSel(idx)} onClick={() => exec(i)}>
              <i.icon size={18} /> {i.label} <small>{i.hint}</small>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
