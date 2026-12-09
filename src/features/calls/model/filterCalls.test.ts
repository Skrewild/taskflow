import { describe, expect, it } from 'vitest';
import type { CallRecord } from '@core/api/types';
import { filterCalls } from './filterCalls';

const call = (id: string, result?: CallRecord['result']): CallRecord => ({
  id, fileName: `${id}.wav`, channel: 'G.711', durationSec: 10, recordedAt: '', result,
});
const list = [
  call('1'),
  call('2', { decision: 'synthetic', score: 0.9, checkedAt: '' }),
  call('3', { decision: 'bona_fide', score: 0.1, checkedAt: '' }),
];

describe('filterCalls', () => {
  it('returns all calls', () => expect(filterCalls(list, 'all')).toHaveLength(3));
  it('returns calls without a result', () => expect(filterCalls(list, 'unchecked').map((c) => c.id)).toEqual(['1']));
  it('filters by decision', () => expect(filterCalls(list, 'synthetic').map((c) => c.id)).toEqual(['2']));
});
