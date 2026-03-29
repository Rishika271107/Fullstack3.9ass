import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginApi } from '../services/authService';

const AuthContext = createContext(null);
const AUTH_STORAGE_KEY = 'app_auth';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (parsed?.token && parsed?.user) {
          setUser(parsed.user);
          setToken(parsed.token);
        }
      } catch (e) {
        console.warn('Failed to parse auth data from localStorage', e);
      }
    }
    setLoading(false);
  }, []);

  const persistAuth = useCallback((userData, jwtToken) => {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ user: userData, token: jwtToken }));
  }, []);

  const clearAuthStorage = useCallback(() => {
    localStorage.removeItem(AUTH_STORAGE_KEY);
  }, []);

  const login = useCallback(
    async ({ email, password }) => {
      setLoading(true);
      setError(null);
      try {
        const { user: loggedInUser, token: jwt } = await loginApi({ email, password });

        setUser(loggedInUser);
        setToken(jwt);
        persistAuth(loggedInUser, jwt);

        // Redirect to dashboard on successful login
        navigate('/dashboard', { replace: true });
      } catch (err) {
        setError(err.message || 'Login failed');
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [navigate, persistAuth]
  );

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    setError(null);
    clearAuthStorage();
    navigate('/login', { replace: true });
  }, [navigate, clearAuthStorage]);

  const isAuthenticated = useMemo(() => Boolean(token), [token]);

  const value = useMemo(
    () => ({ user, token, loading, error, login, logout, isAuthenticated }),
    [user, token, loading, error, login, logout, isAuthenticated]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}