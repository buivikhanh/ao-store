import { createContext, useState, useCallback, useMemo } from 'react';
import authService from '../services/authService';
import { getErrorMessage } from '../services/api';

export const AuthContext = createContext();

function readStoredUser() {
  try {
    return JSON.parse(localStorage.getItem('user'));
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('token'));

  const saveSession = useCallback(({ user: userData, token: authToken }) => {
    setUser(userData);
    setToken(authToken);
    localStorage.setItem('user', JSON.stringify(userData));
    localStorage.setItem('token', authToken);
  }, []);

  // Runs an auth request and exposes the server's message to the calling form
  const authenticate = useCallback(
    async (request, fallbackMessage) => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await request();
        saveSession(response.data);
        return response.data;
      } catch (err) {
        const message = getErrorMessage(err, fallbackMessage);
        setError(message);
        throw new Error(message);
      } finally {
        setIsLoading(false);
      }
    },
    [saveSession]
  );

  const login = useCallback(
    (email, password) =>
      authenticate(() => authService.login(email, password), 'Đăng nhập thất bại'),
    [authenticate]
  );

  const register = useCallback(
    (userData) => authenticate(() => authService.register(userData), 'Đăng ký thất bại'),
    [authenticate]
  );

  const logout = useCallback(async () => {
    setIsLoading(true);
    try {
      await authService.logout();
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      setUser(null);
      setToken(null);
      localStorage.removeItem('user');
      localStorage.removeItem('token');
      setIsLoading(false);
    }
  }, []);

  const updateUser = useCallback((updates) => {
    setUser((prev) => {
      const updated = { ...prev, ...updates };
      localStorage.setItem('user', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const refreshToken = useCallback(async () => {
    try {
      const response = await authService.refreshToken();
      saveSession(response.data);
      return response.data.token;
    } catch (err) {
      await logout();
      throw err;
    }
  }, [logout, saveSession]);

  const value = useMemo(
    () => ({
      user,
      isLoading,
      error,
      token,
      login,
      register,
      logout,
      updateUser,
      refreshToken,
      isAuthenticated: !!user && !!token,
    }),
    [user, isLoading, error, token, login, register, logout, updateUser, refreshToken]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
