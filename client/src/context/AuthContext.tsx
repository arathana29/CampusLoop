import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from '../types';
import { api } from '../api/client';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (data: any) => Promise<{ user: User; devVerificationCode?: string }>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  verifyEmail: (code: string) => Promise<boolean>;
  updateUser: (updatedUser: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('campusloop_token'));
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const fetchCurrentUser = async () => {
    try {
      if (!localStorage.getItem('campusloop_token')) {
        setUser(null);
        setIsLoading(false);
        return;
      }
      const data = await api.get<{ user: User }>('/auth/me');
      setUser(data.user);
    } catch (error) {
      console.warn('Session expired or invalid token:', error);
      localStorage.removeItem('campusloop_token');
      setToken(null);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCurrentUser();
  }, []);

  const login = async (email: string, password: string): Promise<User> => {
    const data = await api.post<{ token: string; user: User }>('/auth/login', { email, password });
    localStorage.setItem('campusloop_token', data.token);
    setToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const register = async (userData: any) => {
    const data = await api.post<{ token: string; user: User; devVerificationCode?: string }>('/auth/register', userData);
    localStorage.setItem('campusloop_token', data.token);
    setToken(data.token);
    setUser(data.user);
    return { user: data.user, devVerificationCode: data.devVerificationCode };
  };

  const logout = () => {
    localStorage.removeItem('campusloop_token');
    setToken(null);
    setUser(null);
  };

  const refreshUser = async () => {
    if (localStorage.getItem('campusloop_token')) {
      try {
        const data = await api.get<{ user: User }>('/auth/me');
        setUser(data.user);
      } catch (e) {
        console.error('Failed to refresh user:', e);
      }
    }
  };

  const verifyEmail = async (code: string): Promise<boolean> => {
    try {
      const data = await api.post<{ isVerified: boolean; message: string }>('/auth/verify', { code });
      if (data.isVerified) {
        if (user) setUser({ ...user, isVerified: true });
        return true;
      }
      return false;
    } catch (error) {
      throw error;
    }
  };

  const updateUser = (partial: Partial<User>) => {
    if (user) {
      setUser({ ...user, ...partial });
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        login,
        register,
        logout,
        refreshUser,
        verifyEmail,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
