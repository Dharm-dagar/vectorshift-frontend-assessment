// Toast.js — lightweight toast system, no external deps
import { useState, useCallback, useEffect } from 'react';

let _addToast = null;

export const toast = {
  success: (msg) => _addToast?.({ type:'success', msg }),
  error:   (msg) => _addToast?.({ type:'error',   msg }),
  info:    (msg) => _addToast?.({ type:'info',     msg }),
  warn:    (msg) => _addToast?.({ type:'warn',     msg }),
};

const ICONS  = { success:'✓', error:'✕', info:'ℹ', warn:'⚠' };
const COLORS = {
  success: { bg:'#ecfdf5', border:'#10b981', icon:'#10b981', text:'#065f46' },
  error:   { bg:'#fef2f2', border:'#ef4444', icon:'#ef4444', text:'#7f1d1d' },
  info:    { bg:'#eef2ff', border:'#6366f1', icon:'#6366f1', text:'#3730a3' },
  warn:    { bg:'#fffbeb', border:'#f59e0b', icon:'#f59e0b', text:'#78350f' },
};

let idCounter = 0;

export const ToastContainer = () => {
  const [toasts, setToasts] = useState([]);

  const add = useCallback((t) => {
    const id = ++idCounter;
    setToasts(prev => [...prev, { ...t, id }]);
    setTimeout(() => setToasts(prev => prev.filter(x => x.id !== id)), 4000);
  }, []);

  useEffect(() => { _addToast = add; return () => { _addToast = null; }; }, [add]);

  const remove = (id) => setToasts(prev => prev.filter(x => x.id !== id));

  return (
    <div style={{ position:'fixed', bottom:80, right:20, zIndex:9999,
      display:'flex', flexDirection:'column', gap:8, alignItems:'flex-end' }}>
      {toasts.map(t => {
        const c = COLORS[t.type] || COLORS.info;
        return (
          <div key={t.id} style={{
            display:'flex', alignItems:'center', gap:10,
            background:c.bg, border:`1.5px solid ${c.border}`,
            borderRadius:10, padding:'10px 14px',
            boxShadow:`0 4px 20px ${c.border}33`,
            fontFamily:"'DM Sans','Segoe UI',sans-serif",
            fontSize:13, fontWeight:500, color:c.text,
            minWidth:240, maxWidth:340,
          }}>
            <span style={{ fontWeight:800, color:c.icon, fontSize:14 }}>{ICONS[t.type]}</span>
            <span style={{ flex:1, lineHeight:1.4 }}>{t.msg}</span>
            <button onClick={() => remove(t.id)} style={{ background:'none', border:'none',
              cursor:'pointer', color:c.icon, fontSize:15, fontWeight:700,
              padding:'0 2px', opacity:0.6 }}>×</button>
          </div>
        );
      })}
    </div>
  );
};
