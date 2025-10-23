// src/components/ProtectedRoute.jsx
import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading, isInitialized } = useAuth();
  const location = useLocation();

  // Show loading while checking authentication or not initialized
  if (loading || !isInitialized) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner"></div>
        <p>Checking authentication...</p>
      </div>
    );
  }

  // Only redirect if not authenticated AND initialized
  if (!isAuthenticated && isInitialized) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Render children when authenticated
  return children;
};

export default ProtectedRoute;