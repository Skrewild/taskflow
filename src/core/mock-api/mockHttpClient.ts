import { ApiError, type HttpClient, type HttpMethod, type TokenProvider } from '../http/HttpClient';
import { MockServer } from './mockServer';

export interface MockControls {
  failureRate: number;
  latencyMs: number;
  reset(): void;
}

export function createMockHttpClient(getToken: TokenProvider, latencyMs = 450): HttpClient & { controls: MockControls } {
  const server = new MockServer();
  const controls: MockControls = { failureRate: 0, latencyMs, reset: () => server.reset() };

  function request<T>(method: HttpMethod, url: string, body?: unknown): Promise<T> {
    const jitter = controls.latencyMs * (0.5 + Math.random());
    return new Promise<T>((resolve, reject) => {
      setTimeout(() => {
        try {
          if (!url.startsWith('/auth/') && Math.random() < controls.failureRate) throw new ApiError(503, `Service unavailable (simulated) – ${method} ${url}`);
          resolve(server.handle(method, url, body, getToken()) as T);
        } catch (e) {
          reject(e);
        }
      }, jitter);
    });
  }

  return {
    controls,
    get: (url) => request('GET', url),
    post: (url, body) => request('POST', url, body),
    patch: (url, body) => request('PATCH', url, body),
    delete: (url) => request('DELETE', url),
  };
}
