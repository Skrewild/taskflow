import { describe, expect, it } from 'vitest';
import type { Project } from '@core/api/types';
import { filterProjects } from './filterProjects';

const p = (id: string, name: string, status: Project['status']): Project => ({
  id, name, status, description: `${name} description`, color: '#000', ownerId: 'u1', dueDate: '', createdAt: '',
});
const list = [p('1', 'Literature Review', 'active'), p('2', 'Spectral Features', 'planned'), p('3', 'Detection Model', 'completed')];

describe('filterProjects', () => {
  it('returns all projects without filters', () => expect(filterProjects(list, '', 'all')).toHaveLength(3));
  it('filters by case-insensitive query', () => expect(filterProjects(list, '  SPECTRAL ', 'all').map((x) => x.id)).toEqual(['2']));
  it('filters by status', () => expect(filterProjects(list, '', 'completed').map((x) => x.id)).toEqual(['3']));
  it('combines both filters', () => expect(filterProjects(list, 'literature', 'planned')).toHaveLength(0));
});
