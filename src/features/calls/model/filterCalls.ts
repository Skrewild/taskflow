import type { CallRecord } from '@core/api/types';

export type CallFilter = 'all' | 'unchecked' | 'bona_fide' | 'synthetic';

export function filterCalls(calls: CallRecord[], filter: CallFilter): CallRecord[] {
  if (filter === 'all') return calls;
  if (filter === 'unchecked') return calls.filter((c) => !c.result);
  return calls.filter((c) => c.result?.decision === filter);
}
