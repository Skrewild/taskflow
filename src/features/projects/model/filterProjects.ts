import type { Project, ProjectStatus } from '@core/api/types';

export function filterProjects(projects: Project[], query: string, status: ProjectStatus | 'all'): Project[] {
  const q = query.trim().toLowerCase();
  return projects.filter(
    (p) => (status === 'all' || p.status === status) && (!q || p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)),
  );
}

export const STATUS_LABEL: Record<string, string> = {
  planned: 'Planned', active: 'Active', completed: 'Completed',
  todo: 'To do', in_progress: 'In progress', review: 'Review', done: 'Done',
};
