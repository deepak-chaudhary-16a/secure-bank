import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api from '../api';

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!localStorage.getItem('nb-token'));

  const refresh = useCallback(async () => {
    try { const { data } = await api.get('/auth/me'); setUser(data.user); }
    catch { localStorage.removeItem('nb-token'); setUser(null); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { if (localStorage.getItem('nb-token')) refresh(); }, [refresh]);

  const authenticate = (data) => { localStorage.setItem('nb-token', data.token); setUser(data.user); return data.user; };
  const login = async (email, password) => authenticate((await api.post('/auth/login', { email, password })).data);
  const register = async (payload) => authenticate((await api.post('/auth/register', payload)).data);
  const logout = () => { localStorage.removeItem('nb-token'); setUser(null); };

  return <Ctx.Provider value={{ user, setUser, loading, login, register, logout, refresh }}>{children}</Ctx.Provider>;
}
