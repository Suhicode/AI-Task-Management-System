import React, { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from './LoadingSpinner';

/**
 * PublicRoute component for handling public routes
 * If restricted is true, authenticated users will be redirected to dashboard
 * If restricted is false, the route is accessible to everyone
 */
const PublicRoute = ({ children, restricted = false }) => {
  const { currentUser, loading } = useAuth();
  const location = useLocation();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  
  // Check authentication from both context and localStorage
  useEffect(() => {
    const token = localStorage.getItem('token');
    const localStorageAuth = localStorage.getItem('isAuthenticated');
    
    // Consider authenticated if either context has user or localStorage has auth flag
    setIsAuthenticated(!!currentUser || (!!token && localStorageAuth === 'true'));
  }, [currentUser]);

  if (loading) {
    return <LoadingSpinner fullScreen />;
  }

  // If route is restricted and user is logged in, redirect to dashboard
  if (restricted && isAuthenticated) {
    // Check if user is coming from admin login
    const isAdminPath = location.pathname.includes('/admin');
    
    // Redirect to appropriate dashboard based on path
    if (isAdminPath) {
      return <Navigate to="/admin/dashboard" replace />;
    } else {
      return <Navigate to="/dashboard" replace />;
    }
  }

  // If route is not restricted or user is not logged in, render the children
  return children;
};

export default PublicRoute;
