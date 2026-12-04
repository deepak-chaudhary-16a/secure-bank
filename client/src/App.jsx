import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import { Spinner } from './components/ui';
import Landing from './pages/Landing';
import { Login, Register } from './pages/Auth';
import Dashboard from './pages/Dashboard';
import Accounts from './pages/Accounts';
import Transfer from './pages/Transfer';
import Transactions from './pages/Transactions';
import Cards from './pages/Cards';
import Loans from './pages/Loans';
import Deposits from './pages/Deposits';
import Bills from './pages/Bills';
import Beneficiaries from './pages/Beneficiaries';
import Notifications from './pages/Notifications';
import Profile from './pages/Profile';
import Admin from './pages/Admin';

function Guard({ admin, children }) {
  const { user, loading } = useAuth();
  if (loading) return <Spinner />;
  if (!user) return <Navigate to="/login" replace />;
  if (admin && user.role !== 'admin') return <Navigate to="/dashboard" replace />;
  if (!admin && user.role === 'admin') return <Navigate to="/admin" replace />;
  return children;
}
function Public({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <Spinner />;
  return user ? <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} replace /> : children;
}

export default function App() {
  const u = (el) => <Guard><Layout>{el}</Layout></Guard>;
  return (
    <Routes>
      <Route path="/" element={<Public><Landing /></Public>} />
      <Route path="/login" element={<Public><Login /></Public>} />
      <Route path="/register" element={<Public><Register /></Public>} />
      <Route path="/dashboard" element={u(<Dashboard />)} />
      <Route path="/accounts" element={u(<Accounts />)} />
      <Route path="/transfer" element={u(<Transfer />)} />
      <Route path="/transactions" element={u(<Transactions />)} />
      <Route path="/cards" element={u(<Cards />)} />
      <Route path="/loans" element={u(<Loans />)} />
      <Route path="/deposits" element={u(<Deposits />)} />
      <Route path="/bills" element={u(<Bills />)} />
      <Route path="/beneficiaries" element={u(<Beneficiaries />)} />
      <Route path="/notifications" element={u(<Notifications />)} />
      <Route path="/profile" element={u(<Profile />)} />
      <Route path="/admin" element={<Guard admin><Layout><Admin /></Layout></Guard>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
