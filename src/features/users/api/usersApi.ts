import type { HttpClient } from '@core/http/HttpClient';
import type { Role, User } from '@core/api/types';

export function createUsersApi(http: HttpClient) {
  return {
    list: () => http.get<User[]>('/users'),
    setRole: (id: string, role: Role) => http.patch<User>(`/users/${id}/role`, { role }),
  };
}
