import { useState, useEffect, useCallback } from 'react';
import { storage } from '../utils/storage';
import { uid } from '../utils/helpers';

const KEY = 'history';

export function useHistory(userId) {
  const [history, setHistory] = useState(() => {
    const all = storage.get(KEY, {});
    if (!userId) return [];
    return all[userId] || [];
  });

  useEffect(() => {
    if (!userId) return;
    const all = storage.get(KEY, {});
    all[userId] = history;
    storage.set(KEY, all);
  }, [history, userId]);

  const add = useCallback((entry) => {
    const full = {
      id: uid(),
      createdAt: Date.now(),
      ...entry
    };
    setHistory(prev => [full, ...prev].slice(0, 100));
    return full;
  }, []);

  const remove = useCallback((id) => {
    setHistory(prev => prev.filter(h => h.id !== id));
  }, []);

  const clear = useCallback(() => setHistory([]), []);

  return { history, add, remove, clear };
}
