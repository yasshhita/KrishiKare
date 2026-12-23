import { createContext, useContext, useEffect, useState } from 'react';
import { api } from './api.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

// Remembers who is logged in and shares it with every component.
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    api('/auth/me')
      .then((data) => setUser(data.user))
      .catch(() => setUser(null))
      .finally(() => setReady(true));
  }, []);

  const enter = (path) => async (body) => {
    const data = await api(path, { method: 'POST', body });
    setUser(data.user);
    return data.user;
  };

  const value = {
    user,
    ready,
    login: enter('/auth/login'),
    register: enter('/auth/register'),
    demoLogin: (role) => enter('/auth/demo')({ role }),
    logout: async () => {
      await api('/auth/logout', { method: 'POST' });
      setUser(null);
    },
  };
  return <AuthContext value={value}>{children}</AuthContext>;
}
