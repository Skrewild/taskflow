import { useState, type FormEvent } from 'react';
import type { TaskPriority, User } from '@core/api/types';
import { Button } from '@shared/ui';
import type { NewTaskInput } from '../api/projectsApi';

export function NewTaskForm({ members, saving, error, onSubmit }: {
  members: User[];
  saving: boolean;
  error: string | null;
  onSubmit: (input: NewTaskInput) => Promise<boolean>;
}) {
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [estimate, setEstimate] = useState(2);
  const [assigneeId, setAssignee] = useState('');

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const ok = await onSubmit({ title, priority, estimate, assigneeId: assigneeId || undefined });
    if (ok) setTitle('');
  };

  return (
    <form className="inline-form" onSubmit={submit}>
      <input className="input grow" placeholder="New task title…" value={title} onChange={(e) => setTitle(e.target.value)} aria-label="Task title" />
      <select className="input" value={priority} onChange={(e) => setPriority(e.target.value as TaskPriority)} aria-label="Priority">
        <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option>
      </select>
      <select className="input" value={estimate} onChange={(e) => setEstimate(Number(e.target.value))} aria-label="Estimate">
        {[1, 2, 3, 5, 8].map((n) => <option key={n} value={n}>{n} pt</option>)}
      </select>
      <select className="input" value={assigneeId} onChange={(e) => setAssignee(e.target.value)} aria-label="Assignee">
        <option value="">Unassigned</option>
        {members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
      </select>
      <Button type="submit" loading={saving}>Add task</Button>
      {error && <p className="form__error full" role="alert">{error}</p>}
    </form>
  );
}
