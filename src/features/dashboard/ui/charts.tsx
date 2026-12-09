import { Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { AnalyticsSummary } from '@core/api/types';

const STATUS_COLORS: Record<string, string> = { todo: '#94a3b8', in_progress: '#6366f1', review: '#f59e0b', done: '#10b981' };
const STATUS_LABEL: Record<string, string> = { todo: 'To do', in_progress: 'In progress', review: 'Review', done: 'Done' };
const axis = { stroke: 'var(--muted)', fontSize: 12 };

export function StatusPieChart({ data }: { data: AnalyticsSummary['byStatus'] }) {
  const rows = data.map((d) => ({ ...d, name: STATUS_LABEL[d.status] }));
  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Pie data={rows} dataKey="count" nameKey="name" innerRadius={60} outerRadius={95} paddingAngle={2} isAnimationActive={false}>
          {rows.map((d) => <Cell key={d.status} fill={STATUS_COLORS[d.status]} />)}
        </Pie>
        <Tooltip />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  );
}

export function WorkloadBarChart({ data }: { data: AnalyticsSummary['byProject'] }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} margin={{ left: -20 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
        <XAxis dataKey="name" tick={axis} interval={0} tickFormatter={(v: string) => v.split(' ')[0]} />
        <YAxis allowDecimals={false} tick={axis} />
        <Tooltip />
        <Legend />
        <Bar dataKey="open" name="Open" stackId="a" fill="#6366f1" isAnimationActive={false} />
        <Bar dataKey="done" name="Done" stackId="a" fill="#10b981" radius={[4, 4, 0, 0]} isAnimationActive={false} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function ChannelBarChart({ data }: { data: AnalyticsSummary['byChannel'] }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} margin={{ left: -20 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
        <XAxis dataKey="channel" tick={axis} />
        <YAxis allowDecimals={false} tick={axis} />
        <Tooltip />
        <Legend />
        <Bar dataKey="bonaFide" name="Bona fide" fill="#10b981" isAnimationActive={false} />
        <Bar dataKey="synthetic" name="Synthetic" fill="#ef4444" isAnimationActive={false} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function TrendLineChart({ data }: { data: AnalyticsSummary['completionTrend'] }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <LineChart data={data} margin={{ left: -20 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
        <XAxis dataKey="date" tick={axis} />
        <YAxis allowDecimals={false} tick={axis} />
        <Tooltip />
        <Legend />
        <Line type="monotone" dataKey="created" name="Created" stroke="#6366f1" strokeWidth={2} dot={false} isAnimationActive={false} />
        <Line type="monotone" dataKey="completed" name="Completed" stroke="#10b981" strokeWidth={2} dot={false} isAnimationActive={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}
