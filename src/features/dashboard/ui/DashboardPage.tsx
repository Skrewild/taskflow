import { useSelector } from 'react-redux';
import { AsyncView, Button, Card } from '@shared/ui';
import { useDocumentTitle } from '@shared/hooks/useDocumentTitle';
import { useAnalytics } from '../model/useAnalytics';
import { KpiCards } from './KpiCards';
import { ChannelBarChart, StatusPieChart, TrendLineChart, WorkloadBarChart } from './charts';

export function DashboardPage({ greetingName }: { greetingName?: string }) {
  useDocumentTitle('Dashboard');
  const { status, data, error, reload, isLoading } = useAnalytics();
  const invalidatedBy = useSelector((s: { dashboard: { lastInvalidatedBy: string | null } }) => s.dashboard.lastInvalidatedBy);

  return (
    <div className="page">
      <div className="page__header">
        <div>
          <h1>Dashboard</h1>
          <p className="muted">{greetingName ? `Welcome back, ${greetingName}.` : 'Overview'} {invalidatedBy && <span className="small">· refreshed after: {invalidatedBy}</span>}</p>
        </div>
        <Button variant="secondary" onClick={reload} loading={isLoading}>Refresh</Button>
      </div>
      <AsyncView status={status} error={error} hasData={!!data} onRetry={reload} loadingLabel="Crunching numbers…">
        {data && (
          <>
            <KpiCards totals={data.totals} />
            <div className="grid grid--2">
              <Card title="Tasks by status"><StatusPieChart data={data.byStatus} /></Card>
              <Card title="Workload by project"><WorkloadBarChart data={data.byProject} /></Card>
              <Card title="Checked calls by channel"><ChannelBarChart data={data.byChannel} /></Card>
              <Card title="Activity – last 14 days"><TrendLineChart data={data.completionTrend} /></Card>
            </div>
          </>
        )}
      </AsyncView>
    </div>
  );
}
