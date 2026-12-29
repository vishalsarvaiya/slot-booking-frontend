import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import { Alert } from './components/ui/Alert.jsx';
import { Brand } from './components/ui/Brand.jsx';
import { Button } from './components/ui/Button.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import PublicBookingPage from './pages/PublicBookingPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import styles from './App.module.css';

function BootScreen() {
  return (
    <div className={styles.boot}>
      <Brand />
      <div className={styles.bootStatus} role="status" aria-live="polite">
        <span className="spinner spinner--lg" aria-hidden="true" />
        <span>Checking your session…</span>
      </div>
    </div>
  );
}

function BootError({ message, onRetry }) {
  return (
    <div className={styles.boot}>
      <Brand />
      <div className={`card ${styles.bootCard}`}>
        <h1>We couldn&apos;t open Slotwise.</h1>
        <Alert variant="error">{message}</Alert>
        <Button type="button" size="lg" onClick={onRetry}>
          Try again
        </Button>
      </div>
    </div>
  );
}

function AuthGate() {
  const { status, error, retry } = useAuth();

  if (status === 'loading') {
    return <BootScreen />;
  }

  if (status === 'error') {
    return <BootError message={error} onRetry={retry} />;
  }

  return <Outlet />;
}

function ProtectedRoute() {
  const { status } = useAuth();

  if (status !== 'authenticated') {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

function GuestRoute({ children }) {
  const { status } = useAuth();

  if (status === 'authenticated') {
    return <Navigate to="/" replace />;
  }

  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/book/:token" element={<PublicBookingPage />} />

        <Route
          element={
            <AuthProvider>
              <AuthGate />
            </AuthProvider>
          }
        >
          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<DashboardPage />} />
          </Route>

          <Route
            path="/login"
            element={
              <GuestRoute>
                <LoginPage />
              </GuestRoute>
            }
          />
          <Route
            path="/register"
            element={
              <GuestRoute>
                <RegisterPage />
              </GuestRoute>
            }
          />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}
