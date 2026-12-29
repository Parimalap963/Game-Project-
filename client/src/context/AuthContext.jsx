import React, { createContext, useContext, useState, useEffect } from 'react';
import api, { getStoredToken, setStoredToken, removeStoredToken, getStoredUser, setStoredUser } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getStoredUser());
  const [token, setToken] = useState(getStoredToken());
  const [loading, setLoading] = useState(true);

  // Validate session on initial load
  useEffect(() => {
    async function initAuth() {
      const storedToken = getStoredToken();
      if (!storedToken) {
        setLoading(false);
        return;
      }

      try {
        const res = await api.auth.getProfile();
        if (res.success && res.user) {
          setUser(res.user);
          setStoredUser(res.user);
        }
      } catch (err) {
        console.warn('Session verification failed:', err.message);
        // Clear invalid token
        logout();
      } finally {
        setLoading(false);
      }
    }

    initAuth();
  }, []);

  const login = async (email, password) => {
    const res = await api.auth.login({ email, password });
    if (res.success && res.token) {
      setToken(res.token);
      setStoredToken(res.token);
      setUser(res.user);
      setStoredUser(res.user);
      return res.user;
    }
    throw new Error(res.message || 'Login failed');
  };

  const register = async (userData) => {
    const res = await api.auth.register(userData);
    if (res.success && res.token) {
      setToken(res.token);
      setStoredToken(res.token);
      setUser(res.user);
      setStoredUser(res.user);
      return res.user;
    }
    throw new Error(res.message || 'Registration failed');
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    removeStoredToken();
  };

  const loginDemo = async (role = 'farmer') => {
    const email = role === 'agronomist' ? 'agronomist@agriassist.ai' : 'farmer@agriassist.ai';
    const password = 'Password123!';
    return await login(email, password);
  };

  const value = {
    user,
    token,
    isAuthenticated: Boolean(token && user),
    loading,
    login,
    register,
    logout,
    loginDemo
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export default AuthContext;

