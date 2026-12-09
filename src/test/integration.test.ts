import { describe, expect, it, beforeEach } from 'vitest';
import { createMemoryStorage } from '@core/storage/StorageService';
import { createMockHttpClient } from '@core/mock-api/mockHttpClient';
import { createAppServices } from '@app/services';
import { createAppStore } from '@app/store';
import { login, logout } from '@features/auth';
import { checkCall, fetchCalls, selectCallById } from '@features/calls';
import { changeTaskStatus, createTask, deleteTask, fetchProjects, selectTaskById } from '@features/projects';
import { fetchProjectTasks } from '@features/projects/model/projectsSlice';
import { settingToggled } from '@features/settings';

function setup() {
  const storage = createMemoryStorage();
  const token = () => storage.get<string>('token');
  const http = createMockHttpClient(token, 0);
  const services = createAppServices({ http, storage });
  const store = createAppStore(services);
  return { store, http, storage };
}
const tick = () => new Promise((r) => setTimeout(r, 20));

describe('application store (integration with mock API)', () => {
  beforeEach(() => localStorage.clear());

  it('logs in and persists the token through the injected TokenStore', async () => {
    const { store, storage } = setup();
    await store.dispatch(login({ email: 'admin@taskflow.dev', password: 'admin123' }));
    expect(store.getState().auth.user?.name).toBe('Sanzhar Duisekeshev');
    expect(storage.get('token')).toMatch(/^tok_/);
  });

  it('reports a readable error for wrong credentials', async () => {
    const { store } = setup();
    await store.dispatch(login({ email: 'admin@taskflow.dev', password: 'nope' }));
    expect(store.getState().auth.session).toEqual({ status: 'failed', error: 'Invalid email or password' });
  });

  it('moving a task notifies other features (dashboard + notifications) via listeners', async () => {
    const { store } = setup();
    await store.dispatch(login({ email: 'admin@taskflow.dev', password: 'admin123' }));
    await store.dispatch(fetchProjects());
    await store.dispatch(fetchProjectTasks('p1'));
    const task = Object.values(store.getState().projects.tasks.entities).find((t) => t.status !== 'done')!;
    const before = store.getState().notifications.items.ids.length;

    await store.dispatch(changeTaskStatus({ taskId: task.id, status: 'done', previous: task.status }));
    await tick();

    const s = store.getState();
    expect(selectTaskById(s, task.id).status).toBe('done');
    expect(s.dashboard.revision).toBe(1);
    expect(s.notifications.items.ids.length).toBe(before + 1);
    expect(s.notifications.toasts.at(-1)?.text).toContain(task.title);
  });

  it('rolls back an optimistic update when the request fails', async () => {
    const { store, http } = setup();
    await store.dispatch(login({ email: 'admin@taskflow.dev', password: 'admin123' }));
    await store.dispatch(fetchProjectTasks('p2'));
    const task = Object.values(store.getState().projects.tasks.entities)[0]!;
    http.controls.failureRate = 1;

    const promise = store.dispatch(changeTaskStatus({ taskId: task.id, status: 'review', previous: task.status }));
    expect(selectTaskById(store.getState(), task.id).status).toBe('review');
    await promise;
    expect(selectTaskById(store.getState(), task.id).status).toBe(task.status);
    expect(store.getState().projects.lastError).toMatch(/simulated/);
  });

  it('respects the user setting that disables task notifications', async () => {
    const { store } = setup();
    store.dispatch(settingToggled('notifyOnTaskChanges'));
    await store.dispatch(login({ email: 'admin@taskflow.dev', password: 'admin123' }));
    await store.dispatch(fetchProjectTasks('p1'));
    const task = Object.values(store.getState().projects.tasks.entities)[0]!;
    await store.dispatch(changeTaskStatus({ taskId: task.id, status: task.status === 'todo' ? 'review' : 'todo', previous: task.status }));
    await tick();
    expect(store.getState().notifications.items.ids.length).toBe(0);
    expect(store.getState().dashboard.revision).toBe(1);
  });

  it('clears user-scoped state on logout but keeps settings', async () => {
    const { store } = setup();
    store.dispatch(settingToggled('showToasts'));
    await store.dispatch(login({ email: 'admin@taskflow.dev', password: 'admin123' }));
    await store.dispatch(fetchProjects());
    await store.dispatch(logout());
    const s = store.getState();
    expect(s.auth.user).toBeNull();
    expect(s.projects.projects.ids).toHaveLength(0);
    expect(s.settings.showToasts).toBe(false);
  });

  it('does not allow a regular user to manage tasks or roles', async () => {
    const { store, http } = setup();
    await store.dispatch(login({ email: 'user@taskflow.dev', password: 'user123' }));
    const created = await store.dispatch(createTask({ projectId: 'p1', input: { title: 'New task', priority: 'low', estimate: 1 } }));
    const deleted = await store.dispatch(deleteTask('t1'));
    expect(created.payload).toMatchObject({ status: 403 });
    expect(deleted.payload).toMatchObject({ status: 403 });
    await expect(http.patch('/users/u3/role', { role: 'admin' })).rejects.toMatchObject({ status: 403 });
  });

  it('allows an admin to create tasks and change roles of other users', async () => {
    const { store, http } = setup();
    await store.dispatch(login({ email: 'admin@taskflow.dev', password: 'admin123' }));
    const created = await store.dispatch(createTask({ projectId: 'p1', input: { title: 'New task', priority: 'low', estimate: 1 } }));
    expect(createTask.fulfilled.match(created)).toBe(true);
    await expect(http.patch('/users/u3/role', { role: 'admin' })).resolves.toMatchObject({ role: 'admin' });
    await expect(http.patch('/users/u1/role', { role: 'user' })).rejects.toMatchObject({ status: 422 });
  });

  it('checking a call stores the decision and updates the dashboard and notifications', async () => {
    const { store } = setup();
    await store.dispatch(login({ email: 'user@taskflow.dev', password: 'user123' }));
    await store.dispatch(fetchCalls());
    expect(selectCallById(store.getState(), 'c9').result).toBeUndefined();

    const promise = store.dispatch(checkCall('c9'));
    expect(store.getState().calls.checkingIds).toEqual(['c9']);
    await promise;
    await tick();

    const s = store.getState();
    expect(selectCallById(s, 'c9').result?.decision).toBe('synthetic');
    expect(s.calls.checkingIds).toEqual([]);
    expect(s.dashboard.revision).toBe(1);
    expect(s.notifications.toasts.at(-1)?.text).toContain('call_009.wav');
  });

  it('keeps the call unchecked when the request fails', async () => {
    const { store, http } = setup();
    await store.dispatch(login({ email: 'user@taskflow.dev', password: 'user123' }));
    await store.dispatch(fetchCalls());
    http.controls.failureRate = 1;
    await store.dispatch(checkCall('c9'));
    expect(selectCallById(store.getState(), 'c9').result).toBeUndefined();
    expect(store.getState().calls.lastError).toMatch(/simulated/);
  });
});
