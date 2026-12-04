import { useEffect, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Icon, Logo } from './ui';
import api from '../api';

const USER_NAV = [
  ['/dashboard', 'Dashboard', 'home'], ['/accounts', 'Accounts', 'bank'], ['/transfer', 'Send Money', 'send'],
  ['/transactions', 'Transactions', 'list'], ['/cards', 'Cards', 'card'], ['/loans', 'Loans', 'percent'],
  ['/deposits', 'Fixed Deposits', 'clock'], ['/bills', 'Pay Bills', 'receipt'], ['/beneficiaries', 'Payees', 'users'],
];
const BOTTOM = [['/dashboard', 'Home', 'home'], ['/transfer', 'Pay', 'send'], ['/transactions', 'History', 'list'], ['/cards', 'Cards', 'card'], ['/profile', 'Me', 'user']];

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const [theme, setTheme] = useState(document.documentElement.dataset.theme || 'dark');
  const isAdmin = user.role === 'admin';

  useEffect(() => { setOpen(false); window.scrollTo(0, 0); }, [loc.pathname]);
  useEffect(() => {
    if (isAdmin) return;
    const load = () => api.get('/notifications').then((r) => setUnread(r.data.unread)).catch(() => {});
    load(); const id = setInterval(load, 30000); return () => clearInterval(id);
  }, [isAdmin, loc.pathname]);

  const toggleTheme = () => {
    const t = theme === 'dark' ? 'light' : 'dark';
    setTheme(t); document.documentElement.dataset.theme = t;
    try { localStorage.setItem('nb-theme', t); } catch { /* ignore */ }
  };
  const hour = new Date().getHours();
  const greet = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="shell">
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <Logo />
        {isAdmin ? <NavLink to="/admin" className="nav"><Icon name="layers" /> Admin Console</NavLink> :
          <>{USER_NAV.map(([to, label, ic]) => <NavLink key={to} to={to} className="nav"><Icon name={ic} /> {label}</NavLink>)}
            <div className="nav-sep">Account</div>
            <NavLink to="/notifications" className="nav"><Icon name="bell" /> Notifications {unread > 0 && <span className="dot" style={{ position: 'static', marginLeft: 'auto' }}>{unread}</span>}</NavLink></>}
        <NavLink to="/profile" className="nav"><Icon name="shield" /> Profile & Security</NavLink>
        <div className="side-user">
          <div className="row"><div className="avatar">{user.name[0]}</div><div style={{ minWidth: 0 }}><b style={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.name}</b><small className="muted">{isAdmin ? 'Administrator' : 'KYC: ' + user.kyc.status.replace('_', ' ')}</small></div></div>
          <button className="btn ghost sm block mt" onClick={() => { logout(); nav('/'); }}><Icon name="logout" size={15} /> Logout</button>
        </div>
      </aside>
      <div className={`scrim ${open ? 'show' : ''}`} onClick={() => setOpen(false)} />
      <div className="main">
        <header className="topbar">
          <button className="icon-btn menu-btn" onClick={() => setOpen(true)} aria-label="Menu"><Icon name="menu" /></button>
          <div className="grow"><small className="muted">{greet} 👋</small><div style={{ fontFamily: 'Sora', fontWeight: 700 }}>{user.name}</div></div>
          <button className="icon-btn" onClick={toggleTheme} aria-label="Toggle theme"><Icon name={theme === 'dark' ? 'sun' : 'moon'} size={18} /></button>
          {!isAdmin && <button className="icon-btn" onClick={() => nav('/notifications')} aria-label="Notifications"><Icon name="bell" size={18} />{unread > 0 && <span className="dot">{unread}</span>}</button>}
          <button className="avatar" onClick={() => nav('/profile')} aria-label="Profile">{user.name[0]}</button>
        </header>
        <div className="fade" key={loc.pathname}>{children}</div>
      </div>
      {!isAdmin && <nav className="bottom-nav">{BOTTOM.map(([to, l, ic]) => <NavLink key={to} to={to}><Icon name={ic} size={20} />{l}</NavLink>)}</nav>}
    </div>
  );
}
