// LocalStorage helpers com JSON + tratamento de erro
const PREFIX = 'clipai:';

export const storage = {
  get(key, fallback = null) {
    try {
      const raw = localStorage.getItem(PREFIX + key);
      if (raw === null || raw === undefined) return fallback;
      return JSON.parse(raw);
    } catch (err) {
      console.warn('storage.get error', key, err);
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
      return true;
    } catch (err) {
      console.error('storage.set error', key, err);
      return false;
    }
  },
  remove(key) {
    try { localStorage.removeItem(PREFIX + key); return true; }
    catch (err) { console.warn('storage.remove error', key, err); return false; }
  },
  clear() {
    try {
      Object.keys(localStorage)
        .filter(k => k.startsWith(PREFIX))
        .forEach(k => localStorage.removeItem(k));
    } catch (err) { console.warn('storage.clear error', err); }
  }
};
