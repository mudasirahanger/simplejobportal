import { createContext, useContext, useEffect, useState } from 'react';
import * as SecureStore from 'expo-secure-store';
import { api } from '@/lib/api';

const TOKEN_KEY = 'auth_token';
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore the session when the app opens
  useEffect(() => {
    (async () => {
      const saved = await SecureStore.getItemAsync(TOKEN_KEY);
      if (saved) {
        try {
          setUser(await api('/me', { token: saved }));
          setToken(saved);
        } catch {
          await SecureStore.deleteItemAsync(TOKEN_KEY); // expired or invalid token
        }
      }
      setLoading(false);
    })();
  }, []);

  const saveSession = async ({ user, token }) => {
    await SecureStore.setItemAsync(TOKEN_KEY, token);
    setToken(token);
    setUser(user);
    return user;
  };

  const login = async (email, password) =>
    saveSession(await api('/login', { method: 'POST', body: { email, password, device_name: 'mobile' } }));

  const register = async (form) =>
    saveSession(await api('/register', { method: 'POST', body: { ...form, device_name: 'mobile' } }));

  const logout = async () => {
    try {
      await api('/logout', { method: 'POST', token });
    } catch {}
    await SecureStore.deleteItemAsync(TOKEN_KEY);
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);