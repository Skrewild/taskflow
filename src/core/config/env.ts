export const env = {
  apiMode: (import.meta.env.VITE_API_MODE ?? 'mock') as 'mock' | 'http',
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL ?? '/api',
  mockLatencyMs: Number(import.meta.env.VITE_MOCK_LATENCY ?? 450),
};
