import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { CheckCircle2, AlertTriangle, Info } from 'lucide-react';
import PinPad from '../components/PinPad';
import Receipt from '../components/Receipt';

const UICtx = createContext(null);
export const useUI = () => useContext(UICtx);

export function UIProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [theme, setTheme] = useState(() => localStorage.getItem('nb_theme') || 'dark');
  const [hideBal, setHideBalState] = useState(() => localStorage.getItem('nb_hide') === '1');
  const [pinReq, setPinReq] = useState(null);
  const [receipt, setReceipt] = useState(null);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('nb_theme', theme);
  }, [theme]);

  const setHideBal = (v) => {
    setHideBalState(v);
    localStorage.setItem('nb_hide', v ? '1' : '0');
  };

  const toast = useCallback((msg, type = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, msg, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4300);
  }, []);

  // Promise-based PIN prompt:  const pin = await askPin('Authorize transfer', '₹500 to Rahul')
  const askPin = useCallback(
    (title = 'Enter your PIN', subtitle = '') => new Promise((resolve) => setPinReq({ title, subtitle, resolve })),
    []
  );
  const closePin = (value) => {
    pinReq?.resolve(value);
    setPinReq(null);
  };

  const showReceipt = useCallback((r) => setReceipt(r), []);

  const Icon = { success: CheckCircle2, error: AlertTriangle, info: Info };

  return (
    <UICtx.Provider value={{ toast, theme, setTheme, hideBal, setHideBal, askPin, showReceipt }}>
      {children}
      <div className="toasts">
        {toasts.map((t) => {
          const I = Icon[t.type] || Info;
          return (
            <div key={t.id} className={`toast ${t.type}`}>
              <I size={20} /> <span>{t.msg}</span>
            </div>
          );
        })}
      </div>
      {pinReq && <PinPad title={pinReq.title} subtitle={pinReq.subtitle} onDone={closePin} />}
      {receipt && <Receipt data={receipt} onClose={() => setReceipt(null)} />}
    </UICtx.Provider>
  );
}
