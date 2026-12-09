import { ApiError, type HttpClient, type HttpMethod, type TokenProvider } from './HttpClient';

export function createFetchHttpClient(baseUrl: string, getToken: TokenProvider): HttpClient {
  async function request<T>(method: HttpMethod, url: string, body?: unknown): Promise<T> {
    const token = getToken();
    const res = await fetch(baseUrl + url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const data = res.status === 204 ? undefined : await res.json().catch(() => undefined);
    if (!res.ok) {
      const message = (data as { message?: string } | undefined)?.message ?? res.statusText;
      throw new ApiError(res.status, message);
    }
    return data as T;
  }

  return {
    get: (url) => request('GET', url),
    post: (url, body) => request('POST', url, body),
    patch: (url, body) => request('PATCH', url, body),
    delete: (url) => request('DELETE', url),
  };
}
