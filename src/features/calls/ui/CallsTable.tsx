import type { CallRecord } from '@core/api/types';
import { Badge, Button, EmptyState } from '@shared/ui';
import { formatDate } from '@shared/lib/format';

export function CallsTable({ calls, checkingIds, onCheck }: {
  calls: CallRecord[];
  checkingIds: string[];
  onCheck: (id: string) => void;
}) {
  if (!calls.length) return <EmptyState>No calls match the filter.</EmptyState>;
  return (
    <table className="table">
      <thead>
        <tr><th>Recording</th><th>Channel</th><th>Duration</th><th>Date</th><th>Synthetic score</th><th>Decision</th></tr>
      </thead>
      <tbody>
        {calls.map((c) => (
          <tr key={c.id}>
            <td>{c.fileName}</td>
            <td>{c.channel}</td>
            <td>{c.durationSec} s</td>
            <td>{formatDate(c.recordedAt)}</td>
            <td>{c.result ? c.result.score.toFixed(2) : '—'}</td>
            <td>
              {c.result
                ? <Badge tone={c.result.decision === 'synthetic' ? 'danger' : 'success'}>{c.result.decision === 'synthetic' ? 'Synthetic' : 'Bona fide'}</Badge>
                : <Button size="sm" variant="secondary" loading={checkingIds.includes(c.id)} onClick={() => onCheck(c.id)}>Check</Button>}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
