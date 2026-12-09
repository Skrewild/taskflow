import { Link } from 'react-router-dom';
import type { Project } from '@core/api/types';
import { Badge, EmptyState } from '@shared/ui';
import { formatDate } from '@shared/lib/format';
import { STATUS_LABEL } from '../model/filterProjects';

const tone = { planned: 'info', active: 'success', completed: 'neutral' } as const;

export function ProjectGrid({ projects }: { projects: Project[] }) {
  if (!projects.length) return <EmptyState>No projects match your filters.</EmptyState>;
  return (
    <div className="grid grid--cards">
      {projects.map((p) => (
        <Link key={p.id} to={`/projects/${p.id}`} className="project-card" style={{ borderTopColor: p.color }}>
          <div className="project-card__head">
            <h3>{p.name}</h3>
            <Badge tone={tone[p.status]}>{STATUS_LABEL[p.status]}</Badge>
          </div>
          <p className="muted">{p.description}</p>
          <div className="small muted">Due {formatDate(p.dueDate)}</div>
        </Link>
      ))}
    </div>
  );
}
