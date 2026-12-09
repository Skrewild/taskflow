import type { HttpClient } from '@core/http/HttpClient';
import type { Project, Task, User } from '@core/api/types';

export type NewTaskInput = Pick<Task, 'title' | 'priority' | 'estimate'> & { description?: string; assigneeId?: string };

export function createProjectsApi(http: HttpClient) {
  return {
    list: () => http.get<Project[]>('/projects'),
    get: (id: string) => http.get<Project>(`/projects/${id}`),
    tasks: (projectId: string) => http.get<Task[]>(`/projects/${projectId}/tasks`),
    createTask: (projectId: string, input: NewTaskInput) => http.post<Task>(`/projects/${projectId}/tasks`, input),
    updateTask: (id: string, patch: Partial<Task>) => http.patch<Task>(`/tasks/${id}`, patch),
    deleteTask: (id: string) => http.delete<{ id: string }>(`/tasks/${id}`),
    members: () => http.get<User[]>('/users'),
  };
}
export type ProjectsApi = ReturnType<typeof createProjectsApi>;
