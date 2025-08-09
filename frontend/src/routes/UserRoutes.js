import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import ProtectedRoute from '../components/common/ProtectedRoute';

// Import user components
import UserDashboard from '../components/user/dashboard/UserDashboard';
import UserTasks from '../components/user/tasks/UserTasks';
import UserProfile from '../components/user/profile/UserProfile';

const UserRoutes = () => {
  return (
    <AuthProvider>
      <Routes>
        <Route 
          path="/user/dashboard" 
          element={
            <ProtectedRoute requiredRole="user">
              <UserDashboard />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/user/tasks" 
          element={
            <ProtectedRoute requiredRole="user">
              <UserTasks />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/user/profile" 
          element={
            <ProtectedRoute requiredRole="user">
              <UserProfile />
            </ProtectedRoute>
          } 
        />
        {/* Redirect any unknown user paths to user dashboard */}
        <Route path="/user" element={<Navigate to="/user/dashboard" replace />} />
        <Route path="/user/*" element={<Navigate to="/user/dashboard" replace />} />
      </Routes>
    </AuthProvider>
  );
};

export default UserRoutes;
