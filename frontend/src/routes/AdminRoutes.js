import React, { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import ProtectedRoute from '../components/common/ProtectedRoute';
import LoadingSpinner from '../components/common/LoadingSpinner';

// Lazy load admin components
const Login = lazy(() => import('../components/admin/auth/Login'));
const Dashboard = lazy(() => import('../components/admin/dashboard/Dashboard'));
const Tasks = lazy(() => import('../components/admin/tasks/Tasks'));
const UploadTasks = lazy(() => import('../components/admin/tasks/UploadTasks'));
const Users = lazy(() => import('../components/admin/users/Users'));

// Loading component for route suspense
const RouteLoading = () => (
  <div className="flex items-center justify-center min-h-screen">
    <LoadingSpinner size="xl" />
  </div>
);

const AdminRoutes = () => {
  return (
    <AuthProvider>
      <Routes>
        {/* Root path redirects to login */}
        <Route path="/" element={<Navigate to="/admin/login" replace />} />
        <Route path="/login" element={<Navigate to="/admin/login" replace />} />
        
        {/* Public route - no auth required */}
        <Route 
          path="/admin/login" 
          element={
            <Suspense fallback={<RouteLoading />}>
              <Login />
            </Suspense>
          } 
        />
        
        {/* Protected routes */}
        <Route 
          path="/dashboard" 
          element={
            <ProtectedRoute>
              <Navigate to="/admin/dashboard" replace />
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/admin/dashboard" 
          element={
            <ProtectedRoute>
              <Suspense fallback={<RouteLoading />}>
                <Dashboard />
              </Suspense>
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/admin/tasks" 
          element={
            <ProtectedRoute>
              <Suspense fallback={<RouteLoading />}>
                <Tasks />
              </Suspense>
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/admin/upload-tasks" 
          element={
            <ProtectedRoute>
              <Suspense fallback={<RouteLoading />}>
                <UploadTasks />
              </Suspense>
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/admin/users" 
          element={
            <ProtectedRoute>
              <Users />
            </ProtectedRoute>
          } 
        />
        <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="/" element={<Navigate to="/admin/login" replace />} />
      </Routes>
    </AuthProvider>
  );
};

export default AdminRoutes;
