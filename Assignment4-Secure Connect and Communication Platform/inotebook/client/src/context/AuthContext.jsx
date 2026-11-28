import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../api.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore the session from the stored token on page load
  useEffect(() => {
    if (!localStorage.getItem('token')) return setLoading(false);
    api('/auth/getuser')
      .then(setUser)
      .catch(() => localStorage.removeItem('token'))
      .finally(() => setLoading(false));
  }, []);

  const login = async (email, password) => {
    const { token, message, ...profile } = await api('/auth/login', {
      method: 'POST',
      body: { email, password },
    });
    localStorage.setItem('token', token);
    setUser(profile);
  };

  const signup = (username, email, password) =>
    api('/auth/signup', { method: 'POST', body: { username, email, password } });

  const logout = async () => {
    await api('/auth/logout', { method: 'POST' }).catch(() => { });
    localStorage.removeItem('token');
    setUser(null);
  };

  return <AuthContext.Provider value={{ user, loading, login, signup, logout }}>{children}</AuthContext.Provider>;
}
