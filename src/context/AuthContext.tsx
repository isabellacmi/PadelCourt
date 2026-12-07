import React, { createContext, useContext, useState } from 'react';
import type { User, AuthUser, AuthContextType } from '../interfaces';

const USER_STORAGE_KEY = 'padel_user';

const PREDEFINED_USERS: User[] = [
  { id: 1, username: 'admin', password: 'admin123', role: 'admin', name: 'Administrador' },
  { id: 2, username: 'user', password: 'user123', role: 'user', name: 'Juan Pérez' },
  { id: 3, username: 'carlos', password: 'carlos123', role: 'user', name: 'Carlos Medina' },
];

function sanitizeUser(user: User | AuthUser): AuthUser {
  return {
    id: user.id,
    username: user.username,
    role: user.role,
    name: user.name,
  };
}

function loadStoredUser(): AuthUser | null {
  try {
    const stored = localStorage.getItem(USER_STORAGE_KEY);
    if (!stored) return null;
    const parsed = JSON.parse(stored);
    if (
      parsed &&
      typeof parsed.id === 'number' &&
      typeof parsed.username === 'string' &&
      (parsed.role === 'admin' || parsed.role === 'user') &&
      typeof parsed.name === 'string'
    ) {
      const safeUser = sanitizeUser(parsed);
      if ('password' in parsed) {
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(safeUser));
      }
      return safeUser;
    }
    localStorage.removeItem(USER_STORAGE_KEY);
    return null;
  } catch {
    localStorage.removeItem(USER_STORAGE_KEY);
    return null;
  }
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(loadStoredUser);

  const login = (username: string, password: string): boolean => {
    const normalizedUsername = username.trim();
    const found = PREDEFINED_USERS.find(
      (u) => u.username === normalizedUsername && u.password === password
    );
    if (found) {
      const safeUser = sanitizeUser(found);
      setUser(safeUser);
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(safeUser));
      return true;
    }
    return false;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem(USER_STORAGE_KEY);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
