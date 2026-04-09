'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getProfile } from '@/lib/auth';
import type { UserProfile } from '@/types';

// ============================================================
// Auth Context types
// ============================================================
interface AuthContextValue {
  token: string | null;
  user: UserProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (token: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

// ============================================================
// AuthProvider — wraps entire app (in layout.tsx)
// ============================================================
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true); // true while checking localStorage

  // On mount, restore token from localStorage and fetch profile
  useEffect(() => {
    const stored = localStorage.getItem('auth_token');
    if (stored) {
      setToken(stored);
      getProfile()
        .then(setUser)
        .catch(() => {
          // Token is invalid/expired — clean up
          localStorage.removeItem('auth_token');
          setToken(null);
        })
        .finally(() => setIsLoading(false));
    } else {
      setIsLoading(false);
    }
  }, []);

  // Called after successful login
  const login = useCallback(async (newToken: string) => {
    localStorage.setItem('auth_token', newToken);
    // Also set cookie so middleware can read it (session cookie)
    document.cookie = `auth_token=${newToken}; path=/; SameSite=Lax`;
    setToken(newToken);
    try {
      const profile = await getProfile();
      setUser(profile);
    } catch {
      // Profile fetch failed — token might still be valid, keep it
    }
  }, []);

  // Clear all auth state
  const logout = useCallback(() => {
    localStorage.removeItem('auth_token');
    // Clear the cookie as well
    document.cookie = 'auth_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
    setToken(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        isAuthenticated: !!token,
        isLoading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// ============================================================
// Hook — use anywhere in client components
// ============================================================
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
