'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { authUtils, AuthState } from '../lib/auth';

interface AuthContextType {
  authState: AuthState;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [authState, setAuthState] = useState<AuthState>({
    isAuthenticated: false,
    user: null,
    token: null
  });
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  // Check authentication status on mount and when pathname changes
  useEffect(() => {
    const checkAuth = () => {
      const state = authUtils.getAuthState();
      setAuthState(state);
      setIsLoading(false);

      // Redirect logic
      const isLoginPage = pathname === '/login';
      const isPublicRoute = pathname === '/' || pathname.startsWith('/api');

      if (state.isAuthenticated && isLoginPage) {
        // User is logged in but on login page, redirect to dashboard
        router.push('/dashboard');
      } else if (!state.isAuthenticated && !isPublicRoute && !isLoginPage) {
        // User is not logged in and not on a public route, redirect to login
        router.push('/login');
      }
    };

    checkAuth();
  }, [pathname, router]);

  // Listen for storage changes to update auth state
  useEffect(() => {
    const handleStorageChange = () => {
      const state = authUtils.getAuthState();
      setAuthState(state);
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const newAuthState = await authUtils.login(email, password);
      setAuthState(newAuthState);
      router.push('/dashboard');
    } catch (error) {
      throw error;
    }
  };

  const logout = () => {
    authUtils.logout();
    setAuthState({
      isAuthenticated: false,
      user: null,
      token: null
    });
    router.push('/login');
  };

  const value = {
    authState,
    login,
    logout,
    isLoading
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
