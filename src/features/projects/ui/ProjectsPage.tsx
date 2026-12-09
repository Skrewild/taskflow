import { useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import type { ProjectStatus } from '@core/api/types';
import { AsyncView } from '@shared/ui';
import { useDebounce } from '@shared/hooks/useDebounce';
import { useDocumentTitle } from '@shared/hooks/useDocumentTitle';
import { useThunkDispatch } from '@shared/lib/store';
import { fetchProjects, selectAllProjects, selectProjectsRequest } from '../model/projectsSlice';
import { filterProjects } from '../model/filterProjects';
import { ProjectGrid } from './ProjectGrid';

export function ProjectsPage() {
  useDocumentTitle('Projects');
  const dispatch = useThunkDispatch();
  const projects = useSelector(selectAllProjects);
  const request = useSelector(selectProjectsRequest);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<ProjectStatus | 'all'>('all');
  const debouncedQuery = useDebounce(query, 250);

  useEffect(() => { void dispatch(fetchProjects()); }, [dispatch]);

  const visible = useMemo(() => filterProjects(projects, debouncedQuery, status), [projects, debouncedQuery, status]);

  return (
    <div className="page">
      <div className="page__header">
        <h1>Projects</h1>
        <div className="toolbar">
          <input className="input" placeholder="Search projects…" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search projects" />
          <select className="input" value={status} onChange={(e) => setStatus(e.target.value as ProjectStatus | 'all')} aria-label="Filter by status">
            <option value="all">All statuses</option>
            <option value="planned">Planned</option>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
          </select>
        </div>
      </div>
      <AsyncView status={request.status} error={request.error} hasData={projects.length > 0} onRetry={() => dispatch(fetchProjects())} loadingLabel="Loading projects…">
        <ProjectGrid projects={visible} />
      </AsyncView>
    </div>
  );
}
