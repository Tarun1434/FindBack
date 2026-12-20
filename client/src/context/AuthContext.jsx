import { createContext, useCallback, useEffect, useState } from 'react';
import { authAPI, TOKEN_KEY } from '../services/api';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [loading, setLoading] = useState(true);

  const saveSession = useCallback((newToken, newUser) => {
    localStorage.setItem(TOKEN_KEY, newToken);
    setToken(newToken);
    setUser(newUser);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    const storedToken = localStorage.getItem(TOKEN_KEY);
    if (!storedToken) {
      setUser(null);
      setLoading(false);
      return null;
    }

    try {
      const response = await authAPI.getMe();
      setUser(response.data.user);
      setToken(storedToken);
      return response.data.user;
    } catch (error) {
      // Only clear token on 401 (invalid/expired token); keep it on temporary 503/network errors
      if (error.response?.status === 401) {
        logout();
      }
      return null;
    } finally {
      setLoading(false);
    }
  }, [logout]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const register = async (formData) => {
    const response = await authAPI.register(formData);
    saveSession(response.data.token, response.data.user);
    return response.data;
  };

  const login = async (credentials) => {
    const response = await authAPI.login(credentials);
    saveSession(response.data.token, response.data.user);
    return response.data;
  };

  const value = {
    user,
    token,
    loading,
    isAuthenticated: Boolean(user && token),
    register,
    login,
    logout,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
