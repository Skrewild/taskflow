import type { AppNotification } from '@core/api/types';
import { EmptyState } from '@shared/ui';
import { cx, timeAgo } from '@shared/lib/format';

const icon = { info: 'ℹ', success: '✓', warning: '!' } as const;

export function NotificationList({ items, onRead }: { items: AppNotification[]; onRead: (id: string) => void }) {
  if (!items.length) return <EmptyState>You're all caught up.</EmptyState>;
  return (
    <ul className="notif-list">
      {items.map((n) => (
        <li key={n.id} className={cx('notif', !n.read && 'notif--unread')} onClick={() => !n.read && onRead(n.id)}>
          <span className={`notif__icon notif__icon--${n.kind}`}>{icon[n.kind]}</span>
          <div className="notif__body">
            <div className="notif__title">{n.title}</div>
            <div className="small muted">{n.message}</div>
            <div className="small muted">{timeAgo(n.createdAt)}</div>
          </div>
        </li>
      ))}
    </ul>
  );
}
