import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';

import { Home } from './pages/Home';
import { Login, Register } from './pages/Login';
import { ResetPassword } from './pages/ResetPassword';
import { Dashboard } from './pages/Dashboard';
import { Upload } from './pages/Upload';
import { AIInsights } from './pages/AIInsights';
import { Insurance } from './pages/Insurance';
import { Timeline } from './pages/Timeline';
import { Profile } from './pages/Profile';
import { MyScans } from './pages/MyScans';
import { ProtectedRoute } from './components/ProtectedRoute';
import { applyLanguage, getStoredLanguage } from './utils/i18n';

const lazyNamed = (loader, name) => lazy(() => loader().then((m) => ({ default: m[name] })));
const AdminConsole = lazyNamed(() => import('./pages/AdminConsole'), 'AdminConsole');

const RouteFallback = () => null;

class RouteErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Unable to load this page.' };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ minHeight: '100vh', backgroundColor: '#faf8f5', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '24px', textAlign: 'center', fontFamily: "'Plus Jakarta Sans', sans-serif", color: '#0f3e17' }}>
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 400, marginBottom: '8px' }}>Page failed to load</h2>
          <p style={{ fontSize: '13.5px', color: '#5b7561', maxWidth: '420px', marginBottom: '18px' }}>{this.state.message}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            style={{ backgroundColor: '#0f3e17', color: '#ffffff', border: 'none', borderRadius: '10px', padding: '10px 20px', fontSize: '13.5px', fontWeight: 600, cursor: 'pointer' }}
          >
            Reload App
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

export function App() {
  useEffect(() => {
    document.documentElement.removeAttribute('data-theme');
    try { localStorage.removeItem('medisage_theme'); } catch {}
    applyLanguage(getStoredLanguage());
  }, []);
  return (
    <AuthProvider>
      <Router>
        <ScrollToTop />
        <RouteErrorBoundary>
          <Suspense fallback={<RouteFallback />}>
          <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/reset-password" element={<ResetPassword />} />

          {/* Protected Health Vault Routes */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/scans"
            element={
              <ProtectedRoute>
                <MyScans />
              </ProtectedRoute>
            }
          />
          <Route path="/my-scans" element={<Navigate to="/scans" replace />} />
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <AdminConsole />
              </ProtectedRoute>
            }
          />
          <Route
            path="/upload"
            element={
              <ProtectedRoute>
                <Upload />
              </ProtectedRoute>
            }
          />
          <Route
            path="/ai-insights"
            element={
              <ProtectedRoute>
                <AIInsights />
              </ProtectedRoute>
            }
          />
          <Route
            path="/insurance"
            element={
              <ProtectedRoute>
                <Insurance />
              </ProtectedRoute>
            }
          />
          <Route
            path="/timeline"
            element={
              <ProtectedRoute>
                <Timeline />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
        </RouteErrorBoundary>
      </Router>
    </AuthProvider>
  );
}

export default App;
