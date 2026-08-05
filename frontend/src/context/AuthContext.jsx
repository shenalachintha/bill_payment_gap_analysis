import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import authService from '../services/authService';
import { isJwtExpired } from '../utils/authToken';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('leco_token');
    localStorage.removeItem('leco_user');
  }, []);

  // Restore authentication state from localStorage on app load
  useEffect(() => {
    const storedToken = localStorage.getItem('leco_token');
    const storedUser = localStorage.getItem('leco_user');

    if (storedToken && storedUser && !isJwtExpired(storedToken)) {
      try {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
      } catch (e) {
        logout();
      }
    } else if (storedToken || storedUser) {
      logout();
    }
    setLoading(false);
  }, [logout]);

  useEffect(() => {
    if (!token) {
      return undefined;
    }

    const intervalId = window.setInterval(() => {
      if (isJwtExpired(token)) {
        logout();
      }
    }, 60000);

    if (isJwtExpired(token)) {
      logout();
    }

    return () => window.clearInterval(intervalId);
  }, [token, logout]);

  const login = async (username, password) => {
    try {
      const response = await authService.login(username, password);
      if (response && response.success && response.data) {
        const { token: jwtToken, username: userName, role, expiresAt } = response.data;
        const userData = { username: userName, role, expiresAt };

        setToken(jwtToken);
        setUser(userData);

        localStorage.setItem('leco_token', jwtToken);
        localStorage.setItem('leco_user', JSON.stringify(userData));

        return { success: true, message: response.message };
      } else {
        return { success: false, message: response.message || 'Login failed' };
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message || 'Authentication failed. Please check backend API server.';
      return { success: false, message: errorMessage };
    }
  };

  const value = {
    user,
    token,
    loading,
    isAuthenticated: !!token,
    login,
    logout
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
