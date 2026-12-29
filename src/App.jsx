import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { LoaderCircle } from 'lucide-react';
import { Alert } from '@/components/ui/alert.jsx';
import { Brand } from '@/components/ui/brand.jsx';
import { Button } from '@/components/ui/button.jsx';
import { Card } from '@/components/ui/card.jsx';
import { useSession, useSessionExpiry } from '@/hooks/useAuth.js';
import DashboardPage from '@/pages/DashboardPage.jsx';
import LoginPage from '@/pages/LoginPage.jsx';
import NotFoundPage from '@/pages/NotFoundPage.jsx';
import PublicBookingPage from '@/pages/PublicBookingPage.jsx';
import RegisterPage from '@/pages/RegisterPage.jsx';

function BootScreen() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 px-5 py-8">
      <Brand />
      <div
        className="flex flex-col items-center gap-3.5 text-[0.85rem] font-semibold text-slate"
        role="status"
        aria-live="polite"
      >
        <LoaderCircle className="size-8 animate-spin text-pine" aria-hidden="true" />
        <span>Checking your session…</span>
      </div>
    </div>
  );
}

function BootError({ message, onRetry }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 px-5 py-8">
      <Brand />
      <Card className="w-full max-w-[27rem] animate-fade-up gap-4 p-7 text-center">
        <h1 className="text-2xl">We couldn&apos;t open Slotwise.</h1>
        <Alert variant="error">{message}</Alert>
        <Button type="button" size="lg" onClick={onRetry}>
          Try again
        </Button>
      </Card>
    </div>
  );
}

function AuthGate() {
  const { isPending, isError, error, refetch } = useSession();
  useSessionExpiry();

  if (isPending) {
    return <BootScreen />;
  }

  if (isError) {
    return (
      <BootError
        message={error?.message || 'We could not check your session. Please try again.'}
        onRetry={refetch}
      />
    );
  }

  return <Outlet />;
}

function ProtectedRoute() {
  const { data: session } = useSession();

  if (!session?.user) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

function GuestRoute({ children }) {
  const { data: session } = useSession();

  if (session?.user) {
    return <Navigate to="/" replace />;
  }

  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/book/:token" element={<PublicBookingPage />} />

        <Route element={<AuthGate />}>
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
