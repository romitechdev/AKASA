import { createContext, useContext, useState, useMemo, useCallback } from 'react';
import { mockUsers } from '../data/mockData';

const AuthContext = createContext(null);

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  const login = useCallback(() => {
    setUser(mockUsers[0]); // Admin user
  }, []);

  const loginAsUser = useCallback(() => {
    setUser(mockUsers[1]); // Regular user
  }, []);

  const logout = useCallback(() => {
    setUser(null);
  }, []);

  const isAdmin = useMemo(() => user?.role === 'ADMIN', [user]);

  const value = useMemo(
    () => ({ user, login, loginAsUser, logout, isAdmin }),
    [user, login, loginAsUser, logout, isAdmin]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export default AuthProvider;
