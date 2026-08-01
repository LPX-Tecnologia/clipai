import { useState, useEffect, useCallback } from 'react';
import { storage } from '../utils/storage';
import { uid } from '../utils/helpers';

const ACCOUNTS_KEY = 'accounts';
const SESSION_KEY = 'session';

function loadAccounts() {
  return storage.get(ACCOUNTS_KEY, []);
}
function saveAccounts(accounts) {
  storage.set(ACCOUNTS_KEY, accounts);
}

export function useAuth() {
  const [user, setUser] = useState(() => storage.get(SESSION_KEY, null));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (user) storage.set(SESSION_KEY, user);
    else storage.remove(SESSION_KEY);
  }, [user]);

  const login = useCallback(async ({ email, password }) => {
    setLoading(true);
    setError(null);
    try {
      await new Promise(r => setTimeout(r, 350));
      const accounts = loadAccounts();
      const found = accounts.find(a => a.email.toLowerCase() === email.toLowerCase());
      if (!found) throw new Error('Conta não encontrada. Cadastre-se primeiro.');
      if (found.password !== password) throw new Error('Senha incorreta.');
      const session = { id: found.id, name: found.name, email: found.email, avatar: found.avatar };
      setUser(session);
      return session;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const register = useCallback(async ({ name, email, password }) => {
    setLoading(true);
    setError(null);
    try {
      await new Promise(r => setTimeout(r, 500));
      const accounts = loadAccounts();
      if (accounts.some(a => a.email.toLowerCase() === email.toLowerCase())) {
        throw new Error('Já existe uma conta com esse e-mail.');
      }
      const newUser = {
        id: uid(),
        name: name.trim(),
        email: email.trim(),
        password, // Em produção: NUNCA armazenar senha em plain text. Hash + salt server-side.
        createdAt: Date.now()
      };
      saveAccounts([...accounts, newUser]);
      const session = { id: newUser.id, name: newUser.name, email: newUser.email };
      setUser(session);
      return session;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    setUser(null);
  }, []);

  const updateProfile = useCallback((patch) => {
    setUser(prev => {
      if (!prev) return prev;
      const next = { ...prev, ...patch };
      const accounts = loadAccounts();
      const updated = accounts.map(a => a.id === prev.id ? { ...a, ...patch } : a);
      saveAccounts(updated);
      return next;
    });
  }, []);

  return { user, loading, error, login, register, logout, updateProfile };
}
