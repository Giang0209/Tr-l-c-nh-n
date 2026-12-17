import { createContext, useContext, useEffect, useState } from 'react';
import * as authApi from '../api/auth.api';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!localStorage.getItem('token'));

  useEffect(() => {
    if (localStorage.getItem('token')) {
      authApi.getMe().then(setUser).catch(() => {}).finally(() => setLoading(false));
    }
    const onLogout = () => setUser(null);
    window.addEventListener('auth:logout', onLogout);
    return () => window.removeEventListener('auth:logout', onLogout);
  }, []);

  const handle = (r) => { localStorage.setItem('token', r.token); setUser(r.user); };
  const login = async (d) => handle(await authApi.login(d));
  const register = async (d) => handle(await authApi.register(d));
  const logout = () => { localStorage.removeItem('token'); setUser(null); };
  const updateProfile = async (d) => setUser(await authApi.updateMe(d));
  const changePassword = (d) => authApi.changePassword(d);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateProfile, changePassword }}>
      {children}
    </AuthContext.Provider>
  );
}
