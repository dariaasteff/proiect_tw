import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import OrganizerDashboard from './pages/OrganizerDashboard';
import ParticipantDashboard from './pages/ParticipantDashboard';
import UserProfile from './pages/UserProfile';

function RequireAuth({ children, role: requiredRole }) {
  const { token, role } = useSelector((state) => state.auth);

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && role !== requiredRole) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route
        path="/dashboard/organizer"
        element={(
          <RequireAuth role="OE">
            <OrganizerDashboard />
          </RequireAuth>
        )}
      />
      <Route
        path="/participant/dashboard"
        element={(
          <RequireAuth role="PARTICIPANT">
            <ParticipantDashboard />
          </RequireAuth>
        )}
      />
      <Route
        path="/participant/profile"
        element={(
          <RequireAuth role="PARTICIPANT">
            <UserProfile />
          </RequireAuth>
        )}
      />
      {/* Legacy route for backward compatibility */}
      <Route
        path="/dashboard/participant"
        element={<Navigate to="/participant/dashboard" replace />}
      />
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default App;
