import React, { createContext, useContext, useState } from 'react';
import type { User } from '../types';

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  register: (name: string, email: string, password: string) => Promise<boolean>;
  loginDemo: () => void;
  isAuthenticated: boolean;
}

interface StoredAccount {
  id: string;
  name: string;
  email: string;
  password: string;
}

const AuthContext = createContext<AuthContextType | null>(null);
const USER_KEY = 'cv-builder-user';
const ACCOUNTS_KEY = 'cv-builder-accounts';

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

function readAccounts(): StoredAccount[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    return raw ? (JSON.parse(raw) as StoredAccount[]) : [];
  } catch {
    return [];
  }
}

function writeAccounts(accounts: StoredAccount[]) {
  try {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    // Ignore storage errors
  }
}

function persistUser(user: User | null) {
  try {
    if (user) {
      localStorage.setItem(USER_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(USER_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    try {
      const savedUser = localStorage.getItem(USER_KEY);
      return savedUser ? (JSON.parse(savedUser) as User) : null;
    } catch {
      localStorage.removeItem(USER_KEY);
      return null;
    }
  });

  const login = async (email: string, password: string): Promise<boolean> => {
    const normalizedEmail = email.trim().toLowerCase();
    const account = readAccounts().find((a) => a.email === normalizedEmail);
    if (!account || account.password !== password) {
      return false;
    }
    const nextUser: User = { id: account.id, name: account.name, email: account.email };
    setUser(nextUser);
    persistUser(nextUser);
    return true;
  };

  const register = async (name: string, email: string, password: string): Promise<boolean> => {
    const normalizedEmail = email.trim().toLowerCase();
    if (!name.trim() || !normalizedEmail || !password) return false;

    const accounts = readAccounts();
    if (accounts.some((a) => a.email === normalizedEmail)) {
      return false;
    }

    const account: StoredAccount = {
      id: Date.now().toString(),
      name: name.trim(),
      email: normalizedEmail,
      password,
    };
    writeAccounts([...accounts, account]);

    const nextUser: User = { id: account.id, name: account.name, email: account.email };
    setUser(nextUser);
    persistUser(nextUser);
    return true;
  };

  const loginDemo = () => {
    const demoUser: User = {
      id: 'demo',
      name: 'Demo User',
      email: 'demo@example.com',
    };
    setUser(demoUser);
    persistUser(demoUser);
  };

  const logout = () => {
    setUser(null);
    persistUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        register,
        loginDemo,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
