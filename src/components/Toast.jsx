import { useEffect, useState } from 'react';
import { IconCheck, IconAlert, IconSparkles, IconX } from './Icons';
import './Toast.css';

let toastIdCounter = 0;
const subscribers = new Set();
let nextId = 0;

export const toast = {
  show(message, type = 'info', opts = {}) {
    const id = ++nextId;
    const duration = opts.duration ?? (type === 'error' ? 5000 : 3500);
    subscribers.forEach(fn => fn({ id, message, type, duration, createdAt: Date.now() }));
  },
  success(msg, opts) { this.show(msg, 'success', opts); },
  error(msg, opts) { this.show(msg, 'error', opts); },
  info(msg, opts) { this.show(msg, 'info', opts); }
};

export default function ToastHost() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    const fn = (item) => {
      setItems(prev => [...prev, item]);
      setTimeout(() => {
        setItems(prev => prev.filter(i => i.id !== item.id));
      }, item.duration);
    };
    subscribers.add(fn);
    return () => { subscribers.delete(fn); };
  }, []);

  const dismiss = (id) => setItems(prev => prev.filter(i => i.id !== id));

  return (
    <div className="toast-host">
      {items.map(t => (
        <div key={t.id} className={`toast toast-${t.type}`}>
          <div className="toast-icon">
            {t.type === 'success' && <IconCheck />}
            {t.type === 'error' && <IconAlert />}
            {t.type === 'info' && <IconSparkles />}
          </div>
          <span>{t.message}</span>
          <button className="toast-close" onClick={() => dismiss(t.id)}>
            <IconX width={14} height={14} />
          </button>
        </div>
      ))}
    </div>
  );
}
