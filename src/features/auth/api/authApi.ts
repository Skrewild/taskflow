import type { HttpClient } from '@core/http/HttpClient';
import type { AuthResponse, User } from '@core/api/types';

export function createAuthApi(http: HttpClient) {
  return {
    login: (email: string, password: string) => http.post<AuthResponse>('/auth/login', { email, password }),
    logout: () => http.post<{ ok: boolean }>('/auth/logout'),
    me: () => http.get<User>('/auth/me'),
    updateProfile: (patch: Partial<Pick<User, 'name' | 'title' | 'avatarColor'>>) => http.patch<User>('/users/me', patch),
  };
}
export type AuthApi = ReturnType<typeof createAuthApi>;

export interface TokenStore {
  get(): string | null;
  set(token: string): void;
  clear(): void;
}
