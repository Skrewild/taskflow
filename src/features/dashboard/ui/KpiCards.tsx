import type { AnalyticsSummary } from '@core/api/types';

export function KpiCards({ totals }: { totals: AnalyticsSummary['totals'] }) {
  const rate = totals.tasks ? Math.round((totals.completed / totals.tasks) * 100) : 0;
  const items = [
    { label: 'Tasks', value: totals.tasks },
    { label: 'Completion rate', value: `${rate}%` },
    { label: 'Checked calls', value: totals.checkedCalls },
    { label: 'Synthetic calls', value: totals.syntheticCalls, warn: totals.syntheticCalls > 0 },
  ];
  return (
    <div className="grid grid--kpi">
      {items.map((i) => (
        <div key={i.label} className={`kpi ${i.warn ? 'kpi--warn' : ''}`}>
          <div className="kpi__value">{i.value}</div>
          <div className="kpi__label">{i.label}</div>
        </div>
      ))}
    </div>
  );
}
