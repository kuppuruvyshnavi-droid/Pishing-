import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { user, isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '80vh',
        color: 'var(--primary-blue)',
        fontSize: '1.2rem',
        fontFamily: 'Outfit, sans-serif'
      }}>
        <div style={{
          border: '3px solid rgba(0, 240, 255, 0.1)',
          borderTop: '3px solid var(--primary-blue)',
          borderRadius: '50%',
          width: '40px',
          height: '40px',
          animation: 'spin 1s linear infinite',
          marginBottom: '1rem',
          marginRight: '10px'
        }}></div>
        <span>Verifying Security Clearance...</span>
        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  if (!isAuthenticated) {
    // Redirect to login page and remember current location
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (adminOnly && user.role !== 'admin') {
    // Unauthorized roles get redirected to home
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedRoute;
