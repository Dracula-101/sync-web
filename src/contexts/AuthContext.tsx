import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import type { User, AuthResponse, LoginCredentials, SignupCredentials } from '../types';
import { authService } from '../services';
import { logError, getUserMessage } from '../utils/errorHandler';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  error: string | null;
  login: (credentials: LoginCredentials) => Promise<void>;
  signup: (credentials: SignupCredentials) => Promise<void>;
  logout: () => Promise<void>;
  googleLogin: (token: string) => Promise<void>;
  isAuthenticated: boolean;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Check if user is logged in on mount
    const initAuth = async () => {
      try {
        const storedUser = localStorage.getItem('user');
        const token = localStorage.getItem('accessToken');

        if (storedUser && token) {
          try {
            const parsedUser = JSON.parse(storedUser);
            setUser(parsedUser);
          } catch (parseErr) {
            console.error('Failed to parse stored user:', {
              error: parseErr,
              timestamp: new Date().toISOString(),
            });
            // Clear corrupted data
            localStorage.removeItem('user');
            localStorage.removeItem('accessToken');
            localStorage.removeItem('refreshToken');
            setError('Session data corrupted. Please login again.');
          }
        }
      } catch (error) {
        console.error('Auth initialization error:', {
          error,
          timestamp: new Date().toISOString(),
        });
        setError('Failed to initialize authentication');
      } finally {
        setLoading(false);
      }
    };

    initAuth();
  }, []);

  const saveAuth = (authData: AuthResponse) => {
    try {
      localStorage.setItem('accessToken', authData.access_token);
      localStorage.setItem('refreshToken', authData.refresh_token);
      localStorage.setItem('user', JSON.stringify(authData.user));
      setUser(authData.user);
      setError(null);
    } catch (error) {
      console.error('Failed to save auth data:', error);
      throw new Error('Failed to save authentication data');
    }
  };

  const login = async (credentials: LoginCredentials) => {
    try {
      setError(null);
      const authData = await authService.login(credentials);
      saveAuth(authData);
    } catch (error) {
      const errorMessage = getUserMessage(error);
      logError('Login', error, { email: credentials.email });
      setError(errorMessage);
      throw error;
    }
  };

  const signup = async (credentials: SignupCredentials) => {
    try {
      setError(null);
      const authData = await authService.signup(credentials);
      saveAuth(authData);
    } catch (error) {
      const errorMessage = getUserMessage(error);
      logError('Signup', error, { email: credentials.email, username: credentials.username });
      setError(errorMessage);
      throw error;
    }
  };

  const logout = async () => {
    try {
      setError(null);
      await authService.logout();
    } catch (error) {
      logError('Logout', error);
      // Continue with local logout even if API call fails
    } finally {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
      setUser(null);
    }
  };

  const googleLogin = async (token: string) => {
    try {
      setError(null);
      const authData = await authService.googleAuth(token);
      saveAuth(authData);
    } catch (error) {
      const errorMessage = getUserMessage(error);
      logError('Google Login', error);
      setError(errorMessage);
      throw error;
    }
  };

  const clearError = () => {
    setError(null);
  };

  const value: AuthContextType = {
    user,
    loading,
    error,
    login,
    signup,
    logout,
    googleLogin,
    isAuthenticated: !!user,
    clearError,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
