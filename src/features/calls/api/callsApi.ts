import type { HttpClient } from '@core/http/HttpClient';
import type { CallRecord } from '@core/api/types';

export function createCallsApi(http: HttpClient) {
  return {
    list: () => http.get<CallRecord[]>('/calls'),
    check: (id: string) => http.post<CallRecord>(`/calls/${id}/check`),
  };
}
export type CallsApi = ReturnType<typeof createCallsApi>;
