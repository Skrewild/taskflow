import { useSelector } from 'react-redux';
import { Navigate, useLocation } from 'react-router-dom';
import { useThunkDispatch } from '@shared/lib/store';
import { useDocumentTitle } from '@shared/hooks/useDocumentTitle';
import { login, selectIsAuthenticated, selectSession } from '../model/authSlice';
import { LoginForm } from './LoginForm';

export function LoginPage() {
  useDocumentTitle('Sign in');
  const dispatch = useThunkDispatch();
  const session = useSelector(selectSession);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/';

  if (isAuthenticated) return <Navigate to={from} replace />;

  return (
    <div className="auth-screen">
      <div className="auth-card">
        <div className="brand brand--lg"><span className="brand__logo">◆</span> TaskFlow</div>
        <p className="muted">Synthetic speech detection for call verification</p>
        <LoginForm
          loading={session.status === 'loading'}
          error={session.status === 'failed' ? session.error : null}
          onSubmit={(email, password) => dispatch(login({ email, password }))}
        />
      </div>
    </div>
  );
}
