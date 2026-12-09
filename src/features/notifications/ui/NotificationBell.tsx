import { useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { useThunkDispatch } from '@shared/lib/store';
import {
  fetchNotifications, markAllNotificationsRead, markNotificationRead, selectAllNotifications, selectUnreadCount,
} from '../model/notificationsSlice';
import { NotificationList } from './NotificationList';

export function NotificationBell() {
  const dispatch = useThunkDispatch();
  const unread = useSelector(selectUnreadCount);
  const items = useSelector(selectAllNotifications);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => { void dispatch(fetchNotifications()); }, [dispatch]);
  useEffect(() => {
    const close = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  return (
    <div className="bell" ref={ref}>
      <button className="icon-btn bell__btn" aria-label={`Notifications (${unread} unread)`} onClick={() => setOpen((o) => !o)}>
        🔔{unread > 0 && <span className="bell__count">{unread}</span>}
      </button>
      {open && (
        <div className="dropdown">
          <div className="dropdown__head">
            <strong>Notifications</strong>
            <button className="link" disabled={!unread} onClick={() => dispatch(markAllNotificationsRead())}>Mark all read</button>
          </div>
          <NotificationList items={items.slice(0, 6)} onRead={(id) => dispatch(markNotificationRead(id))} />
          <Link className="dropdown__foot" to="/notifications" onClick={() => setOpen(false)}>View all</Link>
        </div>
      )}
    </div>
  );
}
