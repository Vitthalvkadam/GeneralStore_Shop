import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, clearToken, getToken, setToken } from '../lib/api.js';

const AuthCtx = createContext(null);

export function AuthProvider({ children }) {
  const [email, setEmail] = useState(null);
  const [checking, setChecking] = useState(!!getToken());

  // On load, confirm a stored token is still valid.
  useEffect(() => {
    if (!getToken()) return;
    api.me().then((r) => setEmail(r.email)).catch(() => setEmail(null)).finally(() => setChecking(false));
  }, []);

  useEffect(() => {
    const off = () => setEmail(null);
    window.addEventListener('sr-logout', off);
    return () => window.removeEventListener('sr-logout', off);
  }, []);

  const login = useCallback(async (e, p) => {
    const r = await api.login(e, p);
    setToken(r.token);
    setEmail(r.email);
  }, []);

  const logout = useCallback(() => { clearToken(); setEmail(null); }, []);

  const value = useMemo(() => ({ email, isAdmin: !!email, checking, login, logout }), [email, checking, login, logout]);
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

export const useAuth = () => useContext(AuthCtx);
