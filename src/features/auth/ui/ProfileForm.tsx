import { useState, type FormEvent } from 'react';
import type { User } from '@core/api/types';
import { Avatar, Button } from '@shared/ui';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#0ea5e9', '#a855f7'];

export function ProfileForm({ user, saving, error, saved, onSave }: {
  user: User;
  saving: boolean;
  error: string | null;
  saved: boolean;
  onSave: (patch: { name: string; title: string; avatarColor: string }) => void;
}) {
  const [name, setName] = useState(user.name);
  const [title, setTitle] = useState(user.title ?? '');
  const [avatarColor, setColor] = useState(user.avatarColor);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    onSave({ name, title, avatarColor });
  };

  return (
    <form className="form" onSubmit={submit}>
      <div className="profile-head">
        <Avatar name={name || user.name} color={avatarColor} size={56} />
        <div>
          <strong>{user.email}</strong>
          <div className="muted small">Role: {user.role}</div>
        </div>
      </div>
      <label className="field"><span>Full name</span><input value={name} onChange={(e) => setName(e.target.value)} /></label>
      <label className="field"><span>Job title</span><input value={title} onChange={(e) => setTitle(e.target.value)} /></label>
      <div className="field">
        <span>Avatar colour</span>
        <div className="swatches">
          {COLORS.map((c) => (
            <button type="button" key={c} aria-label={`Colour ${c}`} className={`swatch ${c === avatarColor ? 'swatch--active' : ''}`} style={{ background: c }} onClick={() => setColor(c)} />
          ))}
        </div>
      </div>
      {error && <p className="form__error" role="alert">{error}</p>}
      {saved && <p className="form__success">Profile saved.</p>}
      <Button type="submit" loading={saving}>Save changes</Button>
    </form>
  );
}
