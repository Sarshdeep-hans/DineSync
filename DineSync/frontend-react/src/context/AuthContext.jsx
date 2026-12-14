import { createContext, useContext, useState } from 'react';
import api from '../api/axios';

// 1. Create the context
const AuthContext = createContext(null);

// Reads the saved user from localStorage (JSON string -> object)
const getSavedUser = () => {
  try {
    const saved = localStorage.getItem('dinesync_user');
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
};

// 2. Provider component: holds the logged-in user for the whole app
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(getSavedUser);
  const [token, setToken] = useState(localStorage.getItem('dinesync_token'));

  // Save user + token in state and in localStorage
  const saveAuth = (userData, jwt) => {
    localStorage.setItem('dinesync_user', JSON.stringify(userData));
    localStorage.setItem('dinesync_token', jwt);
    setUser(userData);
    setToken(jwt);
  };

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    const { user: userData, token: jwt } = res.data.data;
    saveAuth(userData, jwt);
    return userData;
  };

  const register = async (formData) => {
    const res = await api.post('/auth/register', formData);
    const { user: userData, token: jwt } = res.data.data;
    saveAuth(userData, jwt);
    return userData;
  };

  const logout = () => {
    localStorage.removeItem('dinesync_user');
    localStorage.removeItem('dinesync_token');
    setUser(null);
    setToken(null);
  };

  const value = { user, token, isLoggedIn: !!token, login, register, logout };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// 3. Custom hook so components can write: const { user } = useAuth();
export const useAuth = () => useContext(AuthContext);
