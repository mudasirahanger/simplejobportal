'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '@/lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // On first load: restore the session from the saved token
  useEffect(() => {
    const saved = localStorage.getItem('token');
    if (!saved) {
      setLoading(false);
      return;
    }
    api('/me', { token: saved })
      .then((u) => {
        setUser(u);
        setToken(saved);
      })
      .catch(() => localStorage.removeItem('token')) // token expired or invalid
      .finally(() => setLoading(false));
  }, []);

  const saveSession = ({ user, token }) => {
    localStorage.setItem('token', token);
    setToken(token);
    setUser(user);
    return user;
  };

  const login = async (email, password) =>
    saveSession(await api('/login', { method: 'POST', body: { email, password, device_name: 'web' } }));

  const register = async (form) =>
    saveSession(await api('/register', { method: 'POST', body: { ...form, device_name: 'web' } }));

  const logout = async () => {
    try {
      await api('/logout', { method: 'POST', token });
    } catch {}
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, setUser, token, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);