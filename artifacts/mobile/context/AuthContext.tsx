import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { User } from '@/types';
import { SEED_USERS } from '@/data/seed';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  updateUser: (updates: Partial<User>) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const CREDENTIALS: Record<string, string> = {
  'admin@grandhotel.com': 'admin',
  'james.chen@grandhotel.com': 'manager',
  'maria.santos@grandhotel.com': 'employee',
  'david.kim@grandhotel.com': 'manager',
  'ana.rodriguez@grandhotel.com': 'employee',
  'robert.thompson@grandhotel.com': 'employee',
  'emma.wilson@grandhotel.com': 'employee',
  'michael.brown@grandhotel.com': 'employee',
  'lisa.park@grandhotel.com': 'employee',
  'thomas.wright@grandhotel.com': 'employee',
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem('current_user_id').then((id) => {
      if (id) {
        const found = SEED_USERS.find((u) => u.id === id) ?? null;
        setUser(found);
      }
      setLoading(false);
    });
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const expected = CREDENTIALS[email.toLowerCase()];
    if (!expected || expected !== password) {
      return { success: false, error: 'Invalid email or password' };
    }
    const found = SEED_USERS.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!found) return { success: false, error: 'Account not found' };
    await AsyncStorage.setItem('current_user_id', found.id);
    setUser(found);
    return { success: true };
  }, []);

  const logout = useCallback(async () => {
    await AsyncStorage.removeItem('current_user_id');
    setUser(null);
  }, []);

  const updateUser = useCallback(async (updates: Partial<User>) => {
    if (!user) return;
    const updated = { ...user, ...updates };
    setUser(updated);
    // Persist updated user in storage (simple key-value)
    await AsyncStorage.setItem(`user_override_${user.id}`, JSON.stringify(updates));
  }, [user]);

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
