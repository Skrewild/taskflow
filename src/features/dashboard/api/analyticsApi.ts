import type { HttpClient } from '@core/http/HttpClient';
import type { AnalyticsSummary } from '@core/api/types';

export function createAnalyticsApi(http: HttpClient) {
  return { summary: () => http.get<AnalyticsSummary>('/analytics/summary') };
}
export type AnalyticsApi = ReturnType<typeof createAnalyticsApi>;
