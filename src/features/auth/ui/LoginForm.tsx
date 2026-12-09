import { useState, type FormEvent } from 'react';
import { Button } from '@shared/ui';

export function LoginForm({ onSubmit, loading, error }: {
  onSubmit: (email: string, password: string) => void;
  loading: boolean;
  error: string | null;
}) {
  const [email, setEmail] = useState('admin@taskflow.dev');
  const [password, setPassword] = useState('admin123');

  const submit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit(email, password);
  };

  return (
    <form className="form" onSubmit={submit} noValidate>
      <label className="field">
        <span>Email</span>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" required />
      </label>
      <label className="field">
        <span>Password</span>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
      </label>
      {error && <p className="form__error" role="alert">{error}</p>}
      <Button type="submit" loading={loading} disabled={!email || !password}>Sign in</Button>
      <p className="muted small">Admin: admin@taskflow.dev / admin123<br />User: user@taskflow.dev / user123</p>
    </form>
  );
}
