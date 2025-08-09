import React, { useEffect } from 'react';
import { Routes, Route, Navigate, useLocation, useNavigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Import layouts
import AdminLayout from '../layouts/AdminLayout';
import UserLayout from '../layouts/UserLayout';

// Import auth components
import Login from '../components/auth/Login';
import LoadingSpinner from '../components/common/LoadingSpinner';

// Import admin components
import AdminDashboard from '../components/admin/dashboard/AdminDashboard';
import AdminTasks from '../components/admin/tasks/AdminTasks';
import AdminUsers from '../components/admin/users/AdminUsers';

// Import user components
import UserDashboard from '../components/user/dashboard/UserDashboard';
import UserTasks from '../components/user/tasks/UserTasks';
import UserProfile from '../components/user/profile/UserProfile';

// Wrapper for protected routes to prevent unnecessary re-renders
const ProtectedRoute = ({ requiredRole = null }) => {
  const { user, isAdmin, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <LoadingSpinner fullScreen />;
  }

  if (!user) {
    return <Navigate key="login-redirect" to="/login" state={{ from: location }} replace />;
  }

  if (requiredRole === 'admin' && !isAdmin) {
    return <Navigate key="user-dashboard-redirect" to="/user/dashboard" replace />;
  }

  return <Outlet />;
};

ProtectedRoute.displayName = 'ProtectedRoute';

// Memoize layout components to prevent unnecessary re-renders
const AdminRouteLayout = React.memo(() => (
  <AdminLayout>
    <Outlet />
  </AdminLayout>
));

const UserRouteLayout = React.memo(() => (
  <UserLayout>
    <Outlet />
  </UserLayout>
));

const AppRoutes = () => {
  const { user, isAdmin, loading } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  // Handle initial authentication redirect
  useEffect(() => {
    if (loading) return;
    
    // Only run redirect logic for specific paths
    if (['/', '/login'].includes(location.pathname)) {
      if (user) {
        const redirectPath = isAdmin ? '/admin/dashboard' : '/user/dashboard';
        if (location.pathname !== redirectPath) {
          navigate(redirectPath, { replace: true });
        }
      } else if (location.pathname !== '/login') {
        navigate('/login', { replace: true });
      }
    }
  }, [user, isAdmin, loading, location.pathname, navigate]);

  // Show loading spinner while checking auth status
  if (loading) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <Routes>
      {/* Public routes */}
      <Route path="/login" element={<Login />} />
      
      {/* Admin routes */}
      <Route element={<ProtectedRoute requiredRole="admin" />}>
        <Route path="/admin" element={<AdminRouteLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="tasks" element={<AdminTasks />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="*" element={<Navigate to="dashboard" replace />} />
        </Route>
      </Route>

      {/* User routes */}
      <Route element={<ProtectedRoute />}>
        <Route path="/user" element={<UserRouteLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<UserDashboard />} />
          <Route path="tasks" element={<UserTasks />} />
          <Route path="profile" element={<UserProfile />} />
          <Route path="*" element={<Navigate to="dashboard" replace />} />
        </Route>
      </Route>

      {/* Root redirect */}
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
};

export default AppRoutes;
