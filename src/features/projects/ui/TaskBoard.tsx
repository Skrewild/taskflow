import { useState } from 'react';
import type { Task, TaskStatus, User } from '@core/api/types';
import { cx } from '@shared/lib/format';
import { STATUS_LABEL } from '../model/filterProjects';
import { TaskCard } from './TaskCard';

const COLUMNS: TaskStatus[] = ['todo', 'in_progress', 'review', 'done'];

export function TaskBoard({ board, members, pendingIds, canDelete, onMove, onDelete }: {
  board: Record<TaskStatus, Task[]>;
  members: User[];
  pendingIds: string[];
  canDelete: boolean;
  onMove: (task: Task, status: TaskStatus) => void;
  onDelete: (task: Task) => void;
}) {
  const [over, setOver] = useState<TaskStatus | null>(null);
  const all = COLUMNS.flatMap((c) => board[c]);

  return (
    <div className="board">
      {COLUMNS.map((col) => (
        <section
          key={col}
          className={cx('board__col', over === col && 'board__col--over')}
          onDragOver={(e) => { e.preventDefault(); setOver(col); }}
          onDragLeave={() => setOver(null)}
          onDrop={(e) => {
            setOver(null);
            const task = all.find((t) => t.id === e.dataTransfer.getData('text/task-id'));
            if (task && task.status !== col) onMove(task, col);
          }}
        >
          <header className="board__col-head">
            <span>{STATUS_LABEL[col]}</span>
            <span className="count">{board[col].length}</span>
          </header>
          {board[col].map((t) => (
            <TaskCard
              key={t.id}
              task={t}
              assignee={members.find((m) => m.id === t.assigneeId)}
              pending={pendingIds.includes(t.id)}
              canDelete={canDelete}
              onMove={(s) => onMove(t, s)}
              onDelete={() => onDelete(t)}
            />
          ))}
        </section>
      ))}
    </div>
  );
}
