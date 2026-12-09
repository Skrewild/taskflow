import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { AsyncView, Button, Card } from '@shared/ui';
import { useThunkDispatch } from '@shared/lib/store';
import { useDocumentTitle } from '@shared/hooks/useDocumentTitle';
import {
  fetchNotifications, markAllNotificationsRead, markNotificationRead, selectAllNotifications, selectNotificationsRequest, selectUnreadCount,
} from '../model/notificationsSlice';
import { NotificationList } from './NotificationList';

export function NotificationsPage() {
  useDocumentTitle('Notifications');
  const dispatch = useThunkDispatch();
  const items = useSelector(selectAllNotifications);
  const unread = useSelector(selectUnreadCount);
  const request = useSelector(selectNotificationsRequest);

  useEffect(() => { void dispatch(fetchNotifications()); }, [dispatch]);

  return (
    <div className="page page--narrow">
      <div className="page__header">
        <h1>Notifications</h1>
        <Button variant="secondary" disabled={!unread} onClick={() => dispatch(markAllNotificationsRead())}>Mark all as read</Button>
      </div>
      <Card>
        <AsyncView status={request.status} error={request.error} hasData={items.length > 0} onRetry={() => dispatch(fetchNotifications())}>
          <NotificationList items={items} onRead={(id) => dispatch(markNotificationRead(id))} />
        </AsyncView>
      </Card>
    </div>
  );
}
