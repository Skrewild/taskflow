import { env } from '@core/config/env';
import type { CoreServices } from '@core/di/services';
import { createFetchHttpClient } from '@core/http/fetchHttpClient';
import { createMockHttpClient } from '@core/mock-api/mockHttpClient';
import { createLocalStorage, type StorageService } from '@core/storage/StorageService';
import type { HttpClient } from '@core/http/HttpClient';
import { createAuthApi, type AuthDeps, type TokenStore } from '@features/auth';
import { createProjectsApi, type ProjectsDeps } from '@features/projects';
import { createCallsApi, type CallsDeps } from '@features/calls';
import { createNotificationsApi, type NotificationsDeps } from '@features/notifications';

export type ThunkExtra = AuthDeps & ProjectsDeps & CallsDeps & NotificationsDeps;

export interface AppServices extends CoreServices {
  thunkExtra: ThunkExtra;
}

export function createTokenStore(storage: StorageService): TokenStore {
  return {
    get: () => storage.get<string>('token'),
    set: (t) => storage.set('token', t),
    clear: () => storage.remove('token'),
  };
}

export function createAppServices(overrides: { http?: HttpClient; storage?: StorageService } = {}): AppServices {
  const storage = overrides.storage ?? createLocalStorage();
  const tokenStore = createTokenStore(storage);

  let http: HttpClient;
  let mock: CoreServices['mock'];
  if (overrides.http) {
    http = overrides.http;
  } else if (env.apiMode === 'http') {
    http = createFetchHttpClient(env.apiBaseUrl, tokenStore.get);
  } else {
    const client = createMockHttpClient(tokenStore.get, env.mockLatencyMs);
    http = client;
    mock = client.controls;
  }

  return {
    http,
    storage,
    mock,
    thunkExtra: {
      tokenStore,
      authApi: createAuthApi(http),
      projectsApi: createProjectsApi(http),
      callsApi: createCallsApi(http),
      notificationsApi: createNotificationsApi(http),
    },
  };
}
