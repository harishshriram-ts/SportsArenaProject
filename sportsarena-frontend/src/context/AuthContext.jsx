import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { clearStoredAuth, isTokenExpired, readStoredAuth, writeStoredAuth } from '../utils/authStorage';

const AuthContext = createContext(null);

// The session holds exactly what AuthResponse returns: token, id, name, email, role ('USER' | 'ADMIN').
function loadSession() {
  const stored = readStoredAuth();
  if (!stored?.token || isTokenExpired(stored.token)) {
    clearStoredAuth();
    return null;
  }
  return stored;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(loadSession);

  // Takes the AuthResponse from /auth/login or /auth/register and stores the session.
  const signIn = useCallback((response) => {
    const next = {
      token: response.token,
      id: response.id,
      name: response.name,
      email: response.email,
      role: response.role,
    };
    writeStoredAuth(next);
    setUser(next);
    return next;
  }, []);

  const signOut = useCallback(() => {
    clearStoredAuth();
    setUser(null);
  }, []);

  // The Axios interceptor fires this on a 401 from a protected endpoint.
  useEffect(() => {
    window.addEventListener('auth:expired', signOut);
    return () => window.removeEventListener('auth:expired', signOut);
  }, [signOut]);

  // Sign out when the token's own expiry passes while the tab stays open.
  useEffect(() => {
    if (!user?.token) return undefined;
    const timer = setInterval(() => {
      if (isTokenExpired(user.token)) signOut();
    }, 30000);
    return () => clearInterval(timer);
  }, [user, signOut]);

  const value = useMemo(
    () => ({ user, isAuthenticated: Boolean(user), isAdmin: user?.role === 'ADMIN', signIn, signOut }),
    [user, signIn, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
