import { createContext, useContext, useEffect, useState } from 'react';
import api, { getToken, setSession, getStoredUser, clearSession } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => getStoredUser());
  const [loading, setLoading] = useState(() => !!getToken());

  // Re-validate persisted session on load (if any)
  useEffect(() => {
    if (!getToken()) return;
    api.get('/auth/profile')
      .then((res) => {
        const u = res.data.data.user;
        setSession(getToken(), u);
        setUser(u);
      })
      .catch(() => {
        clearSession();
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    const { token, user: u } = res.data.data;
    setSession(token, u);
    setUser(u);
    return u;
  };

  const register = async (payload) => {
    const res = await api.post('/auth/register', payload);
    const { token, user: u } = res.data.data;
    setSession(token, u);
    setUser(u);
    return u;
  };

  const logout = () => {
    api.post('/auth/logout').catch(() => {});
    clearSession();
    setUser(null);
  };

  const updateUser = (u) => {
    setSession(getToken(), u);
    setUser(u);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
export const homeFor = (role) => (role === 'admin' ? '/admin' : role === 'mechanic' ? '/mechanic' : '/customer');
