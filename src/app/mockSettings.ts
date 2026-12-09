import { env } from '@core/config/env';
import type { MockControls } from '@core/mock-api/mockHttpClient';
import type { SettingsState } from '@features/settings';

const SLOW_LATENCY_MS = 3000;

export function applyMockSettings(mock: MockControls | undefined, settings: SettingsState) {
  if (!mock) return;
  mock.failureRate = settings.simulateNetworkErrors ? 1 : 0;
  mock.latencyMs = settings.slowNetwork ? SLOW_LATENCY_MS : env.mockLatencyMs;
}
