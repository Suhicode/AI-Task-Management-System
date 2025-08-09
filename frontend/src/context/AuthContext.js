import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Spinner, Center } from '@chakra-ui/react';
import api from '../config/axios';

// Create auth context
const AuthContext = createContext(null);

// Custom hook to use auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  // State
  const [authState, setAuthState] = useState({
    user: null,
    loading: true,
    error: null
  });
  
  const navigate = useNavigate();
  const navigateRef = useRef(navigate);
  navigateRef.current = navigate;

  // Initialize auth state
  React.useEffect(() => {
    const initAuth = async () => {
      try {
        const token = localStorage.getItem('token');
        const storedUser = localStorage.getItem('user');
        
        if (token && storedUser) {
          try {
            const user = JSON.parse(storedUser);
            if (!user || typeof user !== 'object') {
              throw new Error('Invalid user data');
            }
            api.defaults.headers.common.Authorization = `Bearer ${token}`;
            setAuthState(prev => ({ ...prev, user, loading: false }));
          } catch (parseError) {
            console.error('Failed to parse stored user data:', parseError);
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            setAuthState(prev => ({ ...prev, loading: false }));
          }
        } else {
          setAuthState(prev => ({ ...prev, loading: false }));
        }
      } catch (error) {
        console.error('Failed to initialize auth state:', error);
        setAuthState(prev => ({ 
          ...prev, 
          error: 'Failed to restore auth state',
          loading: false 
        }));
      }
    };

    initAuth();
  }, []);

  // Login handler
  // Using an empty dependency array since we only use setAuthState (stable) and navigateRef (ref)
  const login = useCallback(async (email, password) => {
    try {
      setAuthState(prev => ({ ...prev, loading: true, error: null }));
      
      console.log('Attempting login with:', { email });
      
      const response = await api.post('/auth/login', { email, password });
      console.log('Login response received:', {
        status: response.status,
        statusText: response.statusText,
        headers: response.headers,
        data: response.data
      });
      
      // Validate response structure
      if (!response.data || typeof response.data !== 'object') {
        throw new Error('Invalid response format from server');
      }
      
      // Handle success: false responses
      if (response.data.success === false) {
        throw new Error(response.data.message || 'Login failed');
      }
      
      // Extract token and user from response
      const { token, user } = response.data.data || {};

      if (!token || !user || typeof user !== 'object') {
        console.error('Invalid token or user in response:', { token, user });
        throw new Error('Invalid response data from server');
      }

      // Store auth data
      try {
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));
      } catch (storageError) {
        console.error('Failed to store auth data:', storageError);
        throw new Error('Failed to store authentication data');
      }
      
      // Update API client
      api.defaults.headers.common.Authorization = `Bearer ${token}`;
      
      // Update state using functional update to avoid dependency on authState
      setAuthState(prev => ({
        ...prev,
        user,
        loading: false,
        error: null
      }));
      
      // Navigate based on role
      const dashboardPath = user.role === 'admin' ? '/admin/dashboard' : '/user/dashboard';
      navigateRef.current(dashboardPath, { replace: true });
      
      return user;
    } catch (error) {
      // Enhanced error handling
      console.error('AuthContext login error details:', {
        message: error.message,
        name: error.name,
        response: error.response?.data,
        status: error.response?.status,
        statusText: error.response?.statusText,
        isAxiosError: error.isAxiosError,
        config: {
          url: error.config?.url,
          method: error.config?.method,
          data: error.config?.data
        }
      });

      let errorMessage = 'Login failed';
      
      if (error.code === 'ERR_NETWORK') {
        errorMessage = 'Network error. Please check your connection.';
      } else if (error.response) {
        // Server responded with a status code outside 2xx
        const { status, data } = error.response;
        
        if (status === 401) {
          errorMessage = data?.message || 'Invalid email or password';
        } else if (status === 400) {
          errorMessage = data?.message || 'Invalid request';
        } else if (status >= 500) {
          errorMessage = 'Server error. Please try again later.';
        } else {
          errorMessage = data?.message || `Error: ${status} ${error.response.statusText || ''}`.trim();
        }
      } else if (error.request) {
        // Request was made but no response received
        errorMessage = 'No response from server. Please try again.';
      } else {
        // Something happened in setting up the request
        errorMessage = error.message || 'An unexpected error occurred';
      }

      setAuthState(prev => ({
        ...prev,
        error: errorMessage,
        loading: false,
        user: null
      }));
      
      throw new Error(errorMessage);
    }
  }, [navigateRef]);

  // Logout handler
  const logout = useCallback(() => {
    try {
      // Clear storage
      localStorage.clear();
      
      // Reset API client
      api.defaults.headers.common.Authorization = undefined;
      
      // Reset state
      setAuthState({
        user: null,
        loading: false,
        error: null
      });
      
      // Navigate to login
      navigateRef.current('/login', { replace: true });
    } catch (error) {
      console.error('Logout error:', error);
      // Still navigate to login even if there's an error
      navigateRef.current('/login', { replace: true });
    }
  }, []);

  // Computed values
  const isAuthenticated = Boolean(authState.user);
  const isAdmin = authState.user?.role === 'admin';

  // Context value
  const value = {
    user: authState.user,
    loading: authState.loading,
    error: authState.error,
    isAuthenticated,
    isAdmin,
    login,
    logout
  };

  // Loading state
  if (authState.loading) {
    return (
      <Center h="100vh">
        <Spinner 
          thickness="4px"
          speed="0.65s"
          emptyColor="gray.200"
          color="blue.500"
          size="xl"
        />
      </Center>
    );
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
