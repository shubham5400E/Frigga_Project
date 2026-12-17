import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { getCurrentUserRequest, loginRequest, registerRequest } from '../api/authApi';
import { tokenStorage } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function restoreSession() {
      const token = tokenStorage.get();
      if (!token) {
        if (active) setIsAuthLoading(false);
        return;
      }

      try {
        const data = await getCurrentUserRequest();
        if (active) {
          setUser(data.user);
        }
      } catch (_err) {
        tokenStorage.clear();
        if (active) {
          setUser(null);
        }
      } finally {
        if (active) {
          setIsAuthLoading(false);
        }
      }
    }

    restoreSession();
    return () => {
      active = false;
    };
  }, []);

  const register = useCallback(async (payload) => {
    const data = await registerRequest(payload);
    tokenStorage.set(data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const login = useCallback(async (payload) => {
    const data = await loginRequest(payload);
    tokenStorage.set(data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(() => {
    tokenStorage.clear();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, isAuthLoading, register, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return context;
}
