import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { ErrorState, Spinner } from '../components/Status';
import { useAuth } from '../features/auth/AuthContext';

export function ProtectedRoute() {
  const { user, isRestoring, error, retry } = useAuth();
  const location = useLocation();
  if (isRestoring) return <Spinner />;
  if (error) return <ErrorState message={error.message} onRetry={retry} />;
  return user ? <Outlet /> : <Navigate to="/login" replace state={{ from: location.pathname }} />;
}

export function GuestRoute() {
  const { user, isRestoring } = useAuth();
  const from = (useLocation().state as { from?: string } | null)?.from;
  if (isRestoring) return <Spinner />;
  if (user) return <Navigate to={from ?? '/'} replace />;
  return (
    <main className="grid min-h-full place-items-center p-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow"><Outlet /></div>
    </main>
  );
}
