import axios from 'axios';

// Create axios instance with default config
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5001/api',
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  timeout: 30000, // 30 second timeout
  withCredentials: true // Include credentials (cookies) with requests
});

// Flag to prevent multiple token refresh attempts
let isRefreshing = false;
let failedQueue = [];

// Process queued requests after token refresh
const processQueue = (error, token = null) => {
  for (const promise of failedQueue) {
    if (error) {
      promise.reject(error);
    } else {
      promise.resolve(token);
    }
  }
  failedQueue = [];
};

// Get stored auth token
const getStoredToken = () => {
  try {
    return localStorage.getItem('token');
  } catch (error) {
    console.error('Error accessing localStorage:', error);
    return null;
  }
};

// Initialize auth header if token exists
const token = getStoredToken();
if (token) {
  api.defaults.headers.common.Authorization = `Bearer ${token}`;
}

// Request interceptor for auth token
api.interceptors.request.use(
  (config) => {
    // Skip auth header for auth endpoints
    const isAuthEndpoint = config.url?.includes('/auth/login') || 
                         config.url?.includes('/auth/refresh-token');
    
    if (!isAuthEndpoint) {
      // Get the latest token for non-auth endpoints
      const token = getStoredToken();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }

    // Enhanced logging for development
    if (process.env.NODE_ENV === 'development') {
      console.group(`[API Request] ${config.method?.toUpperCase()} ${config.url}`);
      console.log('Base URL:', config.baseURL);
      console.log('Headers:', config.headers);
      if (config.data) {
        console.log('Request Data:', config.data);
      }
      console.groupEnd();
    }

    return config;
  },
  (error) => {
    console.error('[API Request Error]:', error);
    return Promise.reject({
      message: 'Request failed',
      originalError: error,
      isNetworkError: !error.response,
      config: error.config
    });
  }
);

// Response interceptor for error handling and token refresh
api.interceptors.response.use(
  (response) => {
    if (process.env.NODE_ENV === 'development') {
      console.group(`[API Response] ${response.status} ${response.statusText}`);
      console.log('URL:', response.config.url);
      console.log('Method:', response.config.method?.toUpperCase());
      console.log('Response Data:', response.data);
      console.log('Headers:', response.headers);
      console.groupEnd();
    }
    return response;
  },
  async (error) => {
    const originalRequest = error.config;
    const { response } = error;

    // Handle network errors
    if (!response) {
      console.error('[API Network Error]:', error.message);
      return Promise.reject({
        message: 'Network error. Please check your connection.',
      });
    }

    // Handle 401 with token refresh
    if (response.status === 401 && !originalRequest?._retry) {
      // Don't retry refresh token endpoint
      if (originalRequest.url?.includes('/auth/refresh-token')) {
        localStorage.clear(); // Clear all auth data
        window.location.href = '/login';
        return Promise.reject(error);
      }

      if (isRefreshing) {
        try {
          const token = await new Promise((resolve, reject) => {
            failedQueue.push({ resolve, reject });
          });
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return api(originalRequest);
        } catch (err) {
          return Promise.reject(err);
        }
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refreshToken = localStorage.getItem('refreshToken');
        if (!refreshToken) {
          throw new Error('No refresh token available');
        }

        const { data } = await api.post('/auth/refresh-token', { refreshToken });
        const { token: newToken, refreshToken: newRefreshToken } = data;

        if (!newToken) {
          throw new Error('No token received in refresh response');
        }

        // Update tokens
        localStorage.setItem('token', newToken);
        if (newRefreshToken) {
          localStorage.setItem('refreshToken', newRefreshToken);
        }

        api.defaults.headers.common.Authorization = `Bearer ${newToken}`;
        originalRequest.headers.Authorization = `Bearer ${newToken}`;

        processQueue(null, newToken);
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        localStorage.clear(); // Clear all auth data
        window.location.href = '/login';
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    // Handle other error status codes
    switch (response.status) {
      case 403: {
        console.error('[API Forbidden]:', response.data);
        break;
      }
      case 404: {
        console.error('[API Not Found]:', response.data);
        break;
      }
      case 500: {
        console.error('[API Server Error]:', response.data);
        break;
      }
      default: {
        console.error(`[API Error] ${response.status}:`, response.data);
        break;
      }
    }

    return Promise.reject({
      status: response.status,
      message: response.data?.message || 'An error occurred',
      data: response.data,
    });
  }
);

export default api;
