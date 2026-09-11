'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from './api';
import { getSocket } from './socket';

export interface User {
  id: string;
  email: string;
  fullName: string;
  bio?: string | null;
  location?: string | null;
  avatarUrl?: string | null;
  role: 'USER' | 'ADMIN';
  availableCredits: number;
  escrowCredits: number;
  totalEarned?: number;
  totalSpent?: number;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (credentials: { email: string; password: string }) => Promise<void>;
  register: (data: { email: string; password: string; fullName: string; bio?: string }) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = async () => {
    try {
      const token = localStorage.getItem('skillhop_token');
      if (!token) {
        setUser(null);
        return;
      }
      const userData = await api.get<User>('/auth/me');
      setUser(userData);
    } catch (err) {
      localStorage.removeItem('skillhop_token');
      setUser(null);
    }
  };

  useEffect(() => {
    refreshUser().finally(() => setLoading(false));
  }, []);

  const login = async (credentials: { email: string; password: string }) => {
    const res = await api.post<{ user: User; token: string }>('/auth/login', credentials);
    localStorage.setItem('skillhop_token', res.token);
    setUser(res.user);

    // Reconnect socket with new token
    const socket = getSocket();
    socket.auth = { token: res.token };
    if (!socket.connected) socket.connect();
  };

  const register = async (data: { email: string; password: string; fullName: string; bio?: string }) => {
    const res = await api.post<{ user: User; token: string }>('/auth/register', data);
    localStorage.setItem('skillhop_token', res.token);
    setUser(res.user);

    const socket = getSocket();
    socket.auth = { token: res.token };
    if (!socket.connected) socket.connect();
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {}
    localStorage.removeItem('skillhop_token');
    setUser(null);
    const socket = getSocket();
    if (socket.connected) socket.disconnect();
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
