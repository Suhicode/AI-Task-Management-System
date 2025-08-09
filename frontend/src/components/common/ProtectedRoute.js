import React, { useEffect, useMemo } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from './LoadingSpinner';

/**
 * ProtectedRoute component that handles authentication and role-based access control
 * @param {Object} props - Component props
 * @param {React.ReactNode} props.children - Child components to render if access is granted
 * @param {string} [props.requiredRole] - Required role to access the route (e.g., 'admin', 'user')
 * @param {string[]} [props.allowedRoles] - Array of allowed roles for the route
 * @param {boolean} [props.isPublic] - If true, allows access without authentication
 * @returns {JSX.Element} Protected route component
 */
const ProtectedRoute = ({
  children,
  requiredRole = null,
  allowedRoles = [],
  isPublic = false
}) => {
  const {
    currentUser,
    isAdmin,
    loading,
    isAuthenticated
  } = useAuth();
  
  const location = useLocation();
  const navigate = useNavigate();

  // Memoize the authentication check to prevent unnecessary re-renders
  const authCheck = useMemo(() => {
    if (isPublic) return { hasAccess: true };
    
    if (loading) return { loading: true };
    
    if (!isAuthenticated) {
      return { redirect: '/login', state: { from: location } };
    }
    
    // Check if user has required role
    const hasRequiredRole = !requiredRole || 
      (isAdmin && requiredRole === 'admin') || 
      currentUser?.role === requiredRole;

    // Check if user has any of the allowed roles
    const hasAnyAllowedRole = allowedRoles.length === 0 || 
      allowedRoles.includes(currentUser?.role) || 
      (isAdmin && allowedRoles.includes('admin'));
      
    if (!hasRequiredRole || !hasAnyAllowedRole) {
      return { accessDenied: true };
    }
    
    return { hasAccess: true };
  }, [isAuthenticated, loading, isPublic, currentUser, isAdmin, requiredRole, allowedRoles, location]);

  // Handle redirects and access control
  if (authCheck.loading) {
    return <LoadingSpinner fullScreen />;
  }
  
  if (authCheck.redirect) {
    return <Navigate to={authCheck.redirect} state={authCheck.state} replace />;
  }
  
  if (authCheck.accessDenied) {
    return (
      <div className="access-denied" style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        textAlign: 'center',
        padding: '20px',
        backgroundColor: '#f8f9fa'
      }}>
        <h2 style={{ color: '#dc3545', marginBottom: '1rem' }}>Access Denied</h2>
        <p style={{ marginBottom: '1.5rem' }}>You don't have permission to access this page.</p>
        <button
          type="button"
          onClick={() => window.history.back()}
          style={{
            padding: '0.5rem 1rem',
            backgroundColor: '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '1rem'
          }}
        >
          Go Back
        </button>
      </div>
    );
  }

  // Check if user has required role
  const hasRequiredRole = !requiredRole || 
    (isAdmin && requiredRole === 'admin') || 
    currentUser?.role === requiredRole;

  // Check if user has any of the allowed roles
  const hasAnyAllowedRole = allowedRoles.length === 0 || 
    allowedRoles.includes(currentUser?.role) || 
    (isAdmin && allowedRoles.includes('admin'));

  // Handle access denied (authenticated but wrong role)
  if (!hasRequiredRole || !hasAnyAllowedRole) {
    return (
      <div className="access-denied" style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        textAlign: 'center',
        padding: '20px',
        backgroundColor: '#f8f9fa'
      }}>
        <h2 style={{ color: '#dc3545', marginBottom: '1rem' }}>Access Denied</h2>
        <p style={{ marginBottom: '1.5rem' }}>You don't have permission to access this page.</p>
        <button
          type="button"
          onClick={() => window.history.back()}
          style={{
            padding: '0.5rem 1rem',
            backgroundColor: '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '1rem'
          }}
        >
          Go Back
        </button>
      </div>
    );
  }

  // User is authenticated and has required role
  return children;
};

export default ProtectedRoute;
