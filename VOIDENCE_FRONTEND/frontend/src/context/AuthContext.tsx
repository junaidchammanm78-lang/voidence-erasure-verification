import React, { createContext, useContext, useEffect, useState } from 'react';
import { authApi } from '../services/api';

export interface UserProfile {
  id: string;
  email?: string;
  phone?: string;
  full_name: string;
  role: string;
  isDemo: false;
  authOrigin: 'BACKEND_VERIFIED_SESSION';
}

interface AuthContextType {
  isAuthenticated: boolean;
  isDemoMode: false;
  currentUser: UserProfile | null;
  login: (email: string | undefined, phone: string | undefined, password: string) => Promise<{ success: boolean; error?: string; verification_destination?: string }>;
  verifyOtp: (email: string | undefined, phone: string | undefined, code: string, purpose: string) => Promise<{ success: boolean; error?: string }>;
  register: (payload: { full_name: string; email?: string; phone?: string; password: string; confirm_password: string }) => Promise<{ success: boolean; error?: string; verification_destination?: string }>;
  requestLoginCode: (email: string | undefined, phone: string | undefined) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);

  useEffect(() => {
    authApi
      .me()
      .then((user) =>
        setCurrentUser({
          ...user,
          isDemo: false,
          authOrigin: 'BACKEND_VERIFIED_SESSION',
        })
      )
      .catch(() => setCurrentUser(null))
      .finally(() => setCheckingSession(false));
  }, []);

  const login = async (
    email: string | undefined,
    phone: string | undefined,
    password: string
  ): Promise<{ success: boolean; error?: string; verification_destination?: string }> => {
    try {
      const response = await authApi.login({ email, phone, password });
      return { success: true, verification_destination: response.verification_destination };
    } catch (error: any) {
      return { success: false, error: error.message || 'Sign-in could not be completed.' };
    }
  };

  const verifyOtp = async (
    email: string | undefined,
    phone: string | undefined,
    code: string,
    purpose: string
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      const response = await authApi.verifyOtp({ email, phone, code, purpose });
      setCurrentUser({
        ...response.user,
        isDemo: false,
        authOrigin: 'BACKEND_VERIFIED_SESSION',
      });
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message || 'Verification could not be completed.' };
    }
  };

  const register = async (payload: {
    full_name: string;
    email?: string;
    phone?: string;
    password: string;
    confirm_password: string;
  }): Promise<{ success: boolean; error?: string; verification_destination?: string }> => {
    try {
      const response = await authApi.register({ ...payload, accept_terms: true });
      return { success: true, verification_destination: response.verification_destination };
    } catch (error: any) {
      return { success: false, error: error.message || 'Registration could not be completed.' };
    }
  };

  const requestLoginCode = async (
    email: string | undefined,
    phone: string | undefined
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      await authApi.requestLoginCode({ email, phone });
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message || 'A verification code could not be sent.' };
    }
  };

  const logout = async () => {
    await authApi.logout().catch(() => undefined);
    setCurrentUser(null);
  };

  if (checkingSession) {
    return null;
  }

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated: currentUser !== null,
        isDemoMode: false,
        currentUser,
        login,
        verifyOtp,
        register,
        requestLoginCode,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
