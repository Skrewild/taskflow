import type { ReactNode } from 'react';
import { useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';
import { selectIsAdmin } from '../model/authSlice';

export function RequireAdmin({ children }: { children: ReactNode }) {
  const isAdmin = useSelector(selectIsAdmin);
  return isAdmin ? <>{children}</> : <Navigate to="/" replace />;
}
