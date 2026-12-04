import { useState, useEffect, useCallback } from 'react';

export const inr = (n, dec = 0) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: dec, maximumFractionDigits: dec }).format(n || 0);
export const num = (n) => new Intl.NumberFormat('en-IN').format(n || 0);
export const dt = (d, time = true) => new Date(d).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', ...(time ? { hour: '2-digit', minute: '2-digit' } : {}) });
export const maskAcc = (n = '') => '•••• ' + n.slice(-4);
export const fmtCard = (n = '') => n.replace(/(\d{4})(?=\d)/g, '$1 ');
export const cap = (s = '') => s.charAt(0).toUpperCase() + s.slice(1).replace(/_/g, ' ');
export const calcEmi = (p, rate, m) => { const r = rate / 12 / 100; if (!r) return Math.round(p / m); const f = Math.pow(1 + r, m); return Math.round((p * r * f) / (f - 1)); };
export const fdRate = (m) => (m <= 6 ? 6.0 : m <= 12 ? 6.8 : m <= 24 ? 7.2 : 7.5);
export const fdMaturity = (p, r, m) => Math.round(p * Math.pow(1 + r / 400, 4 * (m / 12)));

export function useForm(init) {
  const [v, setV] = useState(init);
  const bind = (k) => ({ value: v[k] ?? '', onChange: (e) => setV((s) => ({ ...s, [k]: e.target.value })) });
  return [v, bind, setV];
}

// Fetch helper: const { data, loading, error, reload } = useFetch(() => api.get('/x'), [deps])
export function useFetch(fn, deps = []) {
  const [state, setState] = useState({ data: null, loading: true, error: null });
  const load = useCallback(() => {
    setState((s) => ({ ...s, loading: true }));
    return fn().then((r) => setState({ data: r.data, loading: false, error: null }))
      .catch((e) => setState({ data: null, loading: false, error: e.message }));
    // eslint-disable-next-line
  }, deps);
  useEffect(() => { load(); }, [load]);
  return { ...state, reload: load };
}

export const CATEGORY_META = {
  deposit: { icon: 'arrowDown', color: '#2de2a0' }, withdraw: { icon: 'arrowUp', color: '#ffb547' },
  transfer: { icon: 'send', color: '#7b61ff' }, bill: { icon: 'receipt', color: '#4f8bff' },
  loan: { icon: 'percent', color: '#2de2c0' }, emi: { icon: 'percent', color: '#ff5d7a' },
  fd: { icon: 'clock', color: '#b07bff' }, interest: { icon: 'trend', color: '#2de2a0' }, refund: { icon: 'arrowDown', color: '#4f8bff' },
};
