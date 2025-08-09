import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate, type NavigateOptions } from 'react-router-dom';
import axios from '../config/axios';

interface User {
  _id: string;
  name: string;
  email: string;
  avatar?: string;
  role?: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  loadUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: React.ReactNode;
}

const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const navigate = useNavigate();

  // Safe navigation function
  const safeNavigate = useCallback((path: string, options?: NavigateOptions) => {
    try {
      if (navigate) {
        navigate(path, options);
      } else {
        // Fallback to window.location if navigate is not available
        window.location.href = path;
      }
    } catch (error) {
      console.error('Navigation error:', error);
      window.location.href = path;
    }
  }, [navigate]);

  // Register user
  const register = useCallback(async (name: string, email: string, password: string): Promise<void> => {
    try {
      const response = await axios.post('/auth/register', { name, email, password });
      const { token, user } = response.data.data;
      
      if (!token || !user) {
        throw new Error('Invalid response from server');
      }
      
      // Store token and update state
      localStorage.setItem('token', token);
      setToken(token);
      setUser(user);
      
      // Navigate to appropriate dashboard
      safeNavigate(user.role === 'admin' ? '/admin/dashboard' : '/user/dashboard');
    } catch (error) {
      console.error('Registration error:', error);
      throw error;
    }
  }, [safeNavigate]);
  
  // Login user
  const login = useCallback(async (email: string, password: string): Promise<void> => {
    try {
      const response = await axios.post('/auth/login', { email, password });
      const { token, user } = response.data.data;
      
      if (!token || !user) {
        throw new Error('Invalid response from server');
      }
      
      localStorage.setItem('token', token);
      setToken(token);
      setUser(user);
      
      // Navigate to appropriate dashboard
      safeNavigate(user.role === 'admin' ? '/admin/dashboard' : '/user/dashboard');
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  }, [safeNavigate]);

  // Logout user
  const logout = useCallback(async (): Promise<void> => {
    try {
      await axios.post('/auth/logout');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Clear auth state
      localStorage.removeItem('token');
      setToken(null);
      setUser(null);
      safeNavigate('/login');
    }
  }, [safeNavigate]);

  // Load user data
  const loadUser = useCallback(async (): Promise<void> => {
    if (!token) {
      setIsLoading(false);
      return;
    }

    try {
      const response = await axios.get('/auth/me', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.data.success && response.data.data) {
        setUser(response.data.data);
      } else {
        // Logout user if invalid data received
        await logout();
      }
    } catch (error) {
      console.error('Error loading user:', error);
      // Logout user if error occurs
      await logout();
    } finally {
      setIsLoading(false);
    }
  }, [token, logout]);

  // Memoize context value to prevent unnecessary re-renders
  const contextValue = useMemo<AuthContextType>(
    () => ({
      user,
      token,
      isLoading,
      isAuthenticated: !!user && !!token,
      loading: isLoading,
      login,
      register,
      logout,
      loadUser
    }),
    [user, token, isLoading, login, register, logout, loadUser]
  );

  // Load user when token changes
  useEffect(() => {
    if (token) {
      loadUser().catch(console.error);
    } else {
      setIsLoading(false);
    }
  }, [token, loadUser]);

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Export the context and provider
export { AuthProvider };

export default AuthContext;
