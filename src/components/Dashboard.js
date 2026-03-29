import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="dashboard">
      <h1>Dashboard</h1>
      <p>Welcome, {user?.name || user?.email || 'user'}!</p>
      <p>Authenticated user ID: {user?.id || 'N/A'}</p>
      <p>Token: <code>{user ? '••••••••••••••••' : 'N/A'}</code></p>
    </div>
  );
}
