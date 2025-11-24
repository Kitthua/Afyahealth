import React, { createContext, useState, useEffect } from 'react';
import api from './api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for stored token and user on mount
    const token = localStorage.getItem('afya_token');
    const userJson = localStorage.getItem('afya_user');
    
    if (token && userJson) {
      try {
        setUser(JSON.parse(userJson));
      } catch (e) {
        console.error('Failed to parse stored user:', e);
        localStorage.removeItem('afya_token');
        localStorage.removeItem('afya_user');
      }
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      const resp = await api.post('/api/auth/login', { email, password });
      const { token, user } = resp.data;
      localStorage.setItem('afya_token', token);
      localStorage.setItem('afya_user', JSON.stringify(user));
      setUser(user);
      return user;
    } catch (err) {
      console.error('Login error:', err.response?.data || err.message);
      throw err;
    }
  };

  const register = async (payload) => {
    try {
      const resp = await api.post('/api/auth/register', payload);
      const { token, user } = resp.data;
      localStorage.setItem('afya_token', token);
      localStorage.setItem('afya_user', JSON.stringify(user));
      setUser(user);
      return user;
    } catch (err) {
      console.error('Register error:', err.response?.data || err.message);
      throw err;
    }
  };

  const logout = () => {
    localStorage.removeItem('afya_token');
    localStorage.removeItem('afya_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
