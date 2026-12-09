import type { Task, TaskStatus, User } from '@core/api/types';
import { Avatar, Badge } from '@shared/ui';
import { cx } from '@shared/lib/format';

const priorityTone = { low: 'neutral', medium: 'info', high: 'danger' } as const;

export function TaskCard({ task, assignee, pending, canDelete, onMove, onDelete }: {
  task: Task;
  assignee?: User;
  pending: boolean;
  canDelete: boolean;
  onMove: (status: TaskStatus) => void;
  onDelete: () => void;
}) {
  return (
    <article
      className={cx('task-card', pending && 'task-card--pending')}
      draggable={!pending}
      onDragStart={(e) => e.dataTransfer.setData('text/task-id', task.id)}
      aria-busy={pending}
    >
      <div className="task-card__title">{task.title}</div>
      <div className="task-card__meta">
        <Badge tone={priorityTone[task.priority]}>{task.priority}</Badge>
        <span className="small muted">{task.estimate} pt</span>
        {assignee && <Avatar name={assignee.name} color={assignee.avatarColor} size={22} />}
      </div>
      <div className="task-card__actions">
        <select className="input input--sm" value={task.status} disabled={pending} onChange={(e) => onMove(e.target.value as TaskStatus)} aria-label="Move task">
          <option value="todo">To do</option>
          <option value="in_progress">In progress</option>
          <option value="review">Review</option>
          <option value="done">Done</option>
        </select>
        {canDelete && <button className="icon-btn" title="Delete task" aria-label="Delete task" onClick={onDelete} disabled={pending}>✕</button>}
      </div>
    </article>
  );
}
