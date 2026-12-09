import type { ReactNode } from 'react';
import { useSelector } from 'react-redux';
import { Navigate, useLocation } from 'react-router-dom';
import { Spinner } from '@shared/ui';
import { selectIsAuthenticated, selectSession } from '../model/authSlice';

export function RequireAuth({ children }: { children: ReactNode }) {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const session = useSelector(selectSession);
  const location = useLocation();

  if (session.status === 'loading' && !isAuthenticated) return <Spinner label="Restoring session…" />;
  if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return <>{children}</>;
}
