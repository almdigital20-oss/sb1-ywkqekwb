import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { Login } from './pages/Login';
import { LandingPage } from './pages/LandingPage';
import { AdminApp } from './pages/admin/AdminApp';
import { StudentDashboard } from './pages/student/StudentDashboard';

function AppContent() {
  const { user, profile, loading } = useAuth();
  const [showLanding, setShowLanding] = useState(false);

  useEffect(() => {
    const path = window.location.pathname;
    if (path === '/login') {
      setShowLanding(false);
    } else if (path === '/' && !user) {
      setShowLanding(true);
    }
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-gray-600">Carregando...</div>
      </div>
    );
  }

  if (!user || !profile) {
    if (showLanding || window.location.pathname === '/') {
      return <LandingPage />;
    }
    return <Login />;
  }

  if (profile.role === 'admin') {
    return <AdminApp />;
  }

  return <StudentDashboard />;
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
