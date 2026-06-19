/**
 * App.jsx
 * Root component — manages routing between Login and Dashboard based on session state.
 */

import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAuth } from './hooks/useAuth.js';
import { LoginPage } from './pages/LoginPage.jsx';
import { DashboardPage } from './pages/DashboardPage.jsx';
import { Sidebar } from './components/Sidebar.jsx';

// ─── Route guard: redirect to login if not authenticated ──────
const ProtectedLayout = ({ session, logout }) => {
  const navigate = useNavigate();

  useEffect(() => {
    if (session && !session.authenticated) {
      navigate('/', { replace: true });
    }
  }, [session, navigate]);

  if (!session?.authenticated) return null;

  return (
    <div className="app-layout">
      <Sidebar session={session} onLogout={logout} />
      <main className="main-content">
        <Routes>
          <Route path="/dashboard" element={<DashboardPage session={session} />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </main>
    </div>
  );
};

// ─── Public layout ────────────────────────────────────────────
const PublicLayout = ({ session }) => {
  const navigate = useNavigate();

  useEffect(() => {
    if (session?.authenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [session, navigate]);

  return (
    <Routes>
      <Route path="/" element={<LoginPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

// ─── Full-screen loading ──────────────────────────────────────
const FullScreenLoader = () => (
  <div style={{
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    background: 'var(--color-bg)',
    color: 'var(--color-text-muted)',
    fontFamily: 'var(--font-body)',
  }}>
    <div style={{
      width: 48, height: 48,
      background: 'var(--color-primary)',
      borderRadius: 12,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 8,
    }}>
      <svg width="28" height="28" viewBox="0 0 100 100" fill="white">
        <path d="M41.5 20c5.5 0 10.5 2.2 14.1 5.8C57.9 23.3 61.6 22 65.5 22c9.7 0 17.5 7.8 17.5 17.5 0 1-.1 2-.3 2.9C86.5 44.5 90 49.8 90 56c0 8.8-7.2 16-16 16H28c-9.9 0-18-8.1-18-18 0-8.5 5.9-15.7 13.9-17.5C23.9 28 23.5 26.5 23.5 25c0-5.5 8-5 18-5z"/>
      </svg>
    </div>
    <span className="spinner spinner-lg" style={{ color: 'var(--color-primary)' }} />
    <span style={{ fontSize: '0.9rem' }}>Checking session…</span>
  </div>
);

// ─── Root ─────────────────────────────────────────────────────
export default function App() {
  const { session, loading, logout } = useAuth();

  if (loading) return <FullScreenLoader />;

  return (
    <BrowserRouter>
      {/* Toast notifications — positioned top-right */}
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            fontFamily: 'var(--font-body)',
            fontSize: '0.875rem',
            maxWidth: 400,
          },
          success: {
            iconTheme: { primary: 'var(--color-success)', secondary: 'white' },
          },
          error: {
            iconTheme: { primary: 'var(--color-danger)', secondary: 'white' },
            duration: 6000,
          },
        }}
      />

      {session?.authenticated ? (
        <ProtectedLayout session={session} logout={logout} />
      ) : (
        <PublicLayout session={session} />
      )}
    </BrowserRouter>
  );
}
