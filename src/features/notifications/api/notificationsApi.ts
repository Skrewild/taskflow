import type { HttpClient } from '@core/http/HttpClient';
import type { AppNotification } from '@core/api/types';

export type NewNotification = Pick<AppNotification, 'kind' | 'title' | 'message'>;

export function createNotificationsApi(http: HttpClient) {
  return {
    list: () => http.get<AppNotification[]>('/notifications'),
    create: (n: NewNotification) => http.post<AppNotification>('/notifications', n),
    markRead: (id: string) => http.patch<AppNotification>(`/notifications/${id}`, { read: true }),
    markAllRead: () => http.post<AppNotification[]>('/notifications/read-all'),
  };
}
export type NotificationsApi = ReturnType<typeof createNotificationsApi>;
