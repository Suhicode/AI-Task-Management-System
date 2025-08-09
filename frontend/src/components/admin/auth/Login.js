import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Form, Button, Card, Alert, Container, Row, Col } from 'react-bootstrap';
import { FaSignInAlt, FaSpinner, FaLock, FaEnvelope } from 'react-icons/fa';
import { useAuth } from '../../../context/AuthContext';
import api from '../../../config/axios';
import './Auth.css';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  const { login, currentUser, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  
  // Get the redirect path from URL or default to dashboard
  const searchParams = new URLSearchParams(location.search);
  const redirectPath = searchParams.get('redirect') || '/admin/dashboard';

  // Redirect if already logged in
  useEffect(() => {
    if (currentUser && !authLoading) {
      console.log('User is authenticated, redirecting to:', redirectPath);
      navigate(redirectPath, { replace: true });
    }
  }, [currentUser, authLoading, navigate, redirectPath]);

  // Handle auto-login if token exists
  useEffect(() => {
    const token = localStorage.getItem('token');
    const isAuthenticated = localStorage.getItem('isAuthenticated');
    
    if (token && isAuthenticated === 'true' && !currentUser && !authLoading) {
      console.log('Found token, attempting to restore session...');
      const restoreSession = async () => {
        try {
          // Fix the endpoint path - remove the duplicate /api/v1
          const response = await api.get('/auth/me');
          console.log('Session restore response:', response.data);
          
          if (response?.data?.success) {
            console.log('Session restored successfully');
            // AuthProvider will handle the state update
            
            // If we're on the login page, redirect to dashboard
            if (location.pathname.includes('/login')) {
              console.log('Already logged in, redirecting to dashboard');
              navigate('/admin/dashboard', { replace: true });
            }
          }
        } catch (error) {
          console.error('Failed to restore session:', error);
          // Clear invalid tokens
          localStorage.removeItem('token');
          localStorage.removeItem('refreshToken');
          localStorage.removeItem('isAuthenticated');
        }
      };
      
      restoreSession();
    }
  }, [currentUser, authLoading, navigate, location.pathname]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user types
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: null
      }));
    }
    
    if (loginError) setLoginError('');
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    try {
      setIsSubmitting(true);
      setLoginError('');
      
      console.log('Submitting login with:', { email: formData.email });
      console.log('API Configuration:', {
        baseURL: api.defaults.baseURL,
        withCredentials: api.defaults.withCredentials
      });
      
      // Try direct API call first
      try {
        console.log('Attempting direct API login...');
        const directResponse = await api.post('/auth/login', {
          email: formData.email,
          password: formData.password
        });
        
        console.log('Direct API response:', directResponse.data);
        
        // Handle successful response
        if (directResponse.data.success) {
          const { token, user } = directResponse.data.data;
          
          if (!token || !user) {
            throw new Error('Invalid response from server - missing token or user data');
          }
          
          console.log('Login successful, user data:', user);
          
          // Store token and user data
          localStorage.setItem('token', token);
          localStorage.setItem('isAuthenticated', 'true');
          localStorage.setItem('userData', JSON.stringify({
            id: user._id,
            email: user.email,
            role: user.role || 'user',
            name: user.name || user.email.split('@')[0]
          }));
          
          // Set auth header for future requests
          api.defaults.headers.common.Authorization = `Bearer ${token}`;
          
          // Force a small delay to ensure localStorage is updated
          await new Promise(resolve => setTimeout(resolve, 500));
          
          // Redirect based on user role
          const redirectTarget = user.role === 'admin' ? '/admin/dashboard' : '/dashboard';
          console.log('Redirecting to:', redirectTarget);
          navigate(redirectTarget, { replace: true });
          return;
        }
      } catch (directError) {
        console.error('Direct API call error:', directError);
      }
      
      // Fall back to context login if direct call fails
      console.log('Direct API call failed, trying context login...');
      await login(formData.email, formData.password);
      console.log('Context login successful');
      
    } catch (error) {
      console.error('Login error:', error);
      // Show user-friendly error message
      const errorMessage = error.response?.data?.message || 
                         error.message || 
                         'Login failed. Please check your credentials and try again.';
      setLoginError(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <Container>
        <Row className="justify-content-center align-items-center min-vh-100">
          <Col md={8} lg={6} xl={5}>
            <div className="text-center mb-4">
              <h2 className="fw-bold text-primary">Task Manager</h2>
              <p className="text-muted">Admin Dashboard</p>
            </div>
            
            <Card className="shadow-sm">
              <Card.Body className="p-4 p-md-5">
                <div className="text-center mb-4">
                  <div className="avatar-circle bg-primary bg-opacity-10 mx-auto mb-3">
                    <FaLock className="text-primary" size={24} />
                  </div>
                  <h4>Welcome Back</h4>
                  <p className="text-muted">Sign in to continue to your dashboard</p>
                </div>
                
                {loginError && (
                  <Alert variant="danger" className="text-center" onClose={() => setLoginError('')} dismissible>
                    {loginError}
                  </Alert>
                )}
                
                <Form onSubmit={handleSubmit} noValidate>
                  <Form.Group className="mb-3">
                    <Form.Label>Email Address</Form.Label>
                    <div className="input-group">
                      <span className="input-group-text">
                        <FaEnvelope className="text-muted" />
                      </span>
                      <Form.Control
                        type="email"
                        name="email"
                        placeholder="Enter your email"
                        value={formData.email}
                        onChange={handleChange}
                        isInvalid={!!errors.email}
                        disabled={isSubmitting}
                        autoComplete="email"
                      />
                      <Form.Control.Feedback type="invalid">
                        {errors.email}
                      </Form.Control.Feedback>
                    </div>
                  </Form.Group>
                  
                  <Form.Group className="mb-4">
                    <div className="d-flex justify-content-between align-items-center">
                      <Form.Label>Password</Form.Label>
                      <a href="/forgot-password" className="text-decoration-none small">
                        Forgot password?
                      </a>
                    </div>
                    <div className="input-group">
                      <span className="input-group-text">
                        <FaLock className="text-muted" />
                      </span>
                      <Form.Control
                        type={showPassword ? 'text' : 'password'}
                        name="password"
                        placeholder="Enter your password"
                        value={formData.password}
                        onChange={handleChange}
                        isInvalid={!!errors.password}
                        disabled={isSubmitting}
                        autoComplete="current-password"
                      />
                      <button
                        type="button"
                        className="btn btn-outline-secondary"
                        onClick={() => setShowPassword(!showPassword)}
                        disabled={isSubmitting}
                      >
                        {showPassword ? 'Hide' : 'Show'}
                      </button>
                      <Form.Control.Feedback type="invalid">
                        {errors.password}
                      </Form.Control.Feedback>
                    </div>
                  </Form.Group>
                  
                  <Button
                    variant="primary"
                    type="submit"
                    className="w-100 py-2 mb-3"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <FaSpinner className="fa-spin me-2" />
                        Signing In...
                      </>
                    ) : (
                      <>
                        <FaSignInAlt className="me-2" />
                        Sign In
                      </>
                    )}
                  </Button>
                </Form>
                
                <div className="text-center mt-4">
                  <p className="mb-0 text-muted">
                    Don't have an account?{' '}
                    <a href="/contact" className="text-decoration-none">
                      Contact administrator
                    </a>
                  </p>
                </div>
              </Card.Body>
            </Card>
            
            <div className="text-center mt-4">
              <p className="text-muted small">
                &copy; {new Date().getFullYear()} Task Manager. All rights reserved.
              </p>
            </div>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default Login;
