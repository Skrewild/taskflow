import type { AnalyticsSummary, AppNotification, AudioChannel, AuthResponse, Task, TaskStatus, User } from '../api/types';
import { ApiError } from '../http/HttpClient';
import { createSeed, SYNTHETIC_THRESHOLD, type MockDb } from './seed';

type Handler = (ctx: { params: Record<string, string>; body: any; userId: string | null }) => unknown;
interface Route { method: string; pattern: RegExp; keys: string[]; handler: Handler; auth: boolean; adminOnly: boolean }

const DB_KEY = 'taskflow:mock-db-v3';
const newId = (p: string) => `${p}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
const strip = ({ password: _p, ...u }: User & { password: string }): User => u;

export class MockServer {
  private db: MockDb;
  private routes: Route[] = [];

  constructor(private persist = typeof localStorage !== 'undefined') {
    this.db = this.load();
    this.registerRoutes();
  }

  private load(): MockDb {
    if (this.persist) {
      const raw = localStorage.getItem(DB_KEY);
      if (raw) try { return JSON.parse(raw) as MockDb; } catch {}
    }
    return createSeed();
  }

  private save() {
    if (this.persist) localStorage.setItem(DB_KEY, JSON.stringify(this.db));
  }

  reset() {
    this.db = createSeed();
    this.save();
  }

  private on(method: string, path: string, handler: Handler, { auth = true, adminOnly = false } = {}) {
    const keys: string[] = [];
    const pattern = new RegExp('^' + path.replace(/:(\w+)/g, (_, k) => (keys.push(k), '([^/]+)')) + '$');
    this.routes.push({ method, pattern, keys, handler, auth, adminOnly });
  }

  handle(method: string, url: string, body: unknown, token: string | null): unknown {
    const path = url.split('?')[0];
    for (const r of this.routes) {
      if (r.method !== method) continue;
      const m = r.pattern.exec(path);
      if (!m) continue;
      const userId = token ? this.db.sessions[token] ?? null : null;
      if (r.auth && !userId) throw new ApiError(401, 'Session expired. Please sign in again.');
      if (r.adminOnly && this.db.users.find((u) => u.id === userId)?.role !== 'admin') {
        throw new ApiError(403, 'Only administrators can do this');
      }
      const params = Object.fromEntries(r.keys.map((k, i) => [k, decodeURIComponent(m[i + 1])]));
      const result = r.handler({ params, body, userId });
      this.save();
      return structuredClone(result);
    }
    throw new ApiError(404, `No route for ${method} ${path}`);
  }

  private pushNotification(n: Omit<AppNotification, 'id' | 'read' | 'createdAt'>) {
    const item: AppNotification = { ...n, id: newId('n'), read: false, createdAt: new Date().toISOString() };
    this.db.notifications.unshift(item);
    return item;
  }

  private registerRoutes() {
    const db = () => this.db;

    this.on('POST', '/auth/login', ({ body }): AuthResponse => {
      const user = db().users.find((u) => u.email.toLowerCase() === String(body?.email).toLowerCase());
      if (!user || user.password !== body?.password) throw new ApiError(401, 'Invalid email or password');
      const token = newId('tok_');
      db().sessions[token] = user.id;
      return { token, user: strip(user) };
    }, { auth: false });
    this.on('POST', '/auth/logout', () => ({ ok: true }));
    this.on('GET', '/auth/me', ({ userId }) => strip(db().users.find((u) => u.id === userId)!));
    this.on('PATCH', '/users/me', ({ userId, body }) => {
      const user = db().users.find((u) => u.id === userId)!;
      if (body.name !== undefined && String(body.name).trim().length < 2) throw new ApiError(422, 'Name must have at least 2 characters');
      Object.assign(user, { name: body.name ?? user.name, title: body.title ?? user.title, avatarColor: body.avatarColor ?? user.avatarColor });
      return strip(user);
    });
    this.on('GET', '/users', () => db().users.map(strip));
    this.on('PATCH', '/users/:id/role', ({ params, body, userId }) => {
      const user = db().users.find((u) => u.id === params.id);
      if (!user) throw new ApiError(404, 'User not found');
      if (user.id === userId) throw new ApiError(422, 'You cannot change your own role');
      if (body?.role !== 'admin' && body?.role !== 'user') throw new ApiError(422, 'Unknown role');
      user.role = body.role;
      return strip(user);
    }, { adminOnly: true });

    this.on('GET', '/projects', () => db().projects);
    this.on('GET', '/projects/:id', ({ params }) => {
      const p = db().projects.find((x) => x.id === params.id);
      if (!p) throw new ApiError(404, 'Project not found');
      return p;
    });
    this.on('GET', '/projects/:id/tasks', ({ params }) => db().tasks.filter((t) => t.projectId === params.id));
    this.on('POST', '/projects/:id/tasks', ({ params, body }) => {
      if (!body?.title || String(body.title).trim().length < 3) throw new ApiError(422, 'Title must have at least 3 characters');
      const now = new Date().toISOString();
      const task: Task = {
        id: newId('t'), projectId: params.id, title: String(body.title).trim(), description: body.description ?? '',
        status: 'todo', priority: body.priority ?? 'medium', assigneeId: body.assigneeId, estimate: Number(body.estimate ?? 1),
        createdAt: now, updatedAt: now,
      };
      db().tasks.push(task);
      return task;
    }, { adminOnly: true });
    this.on('PATCH', '/tasks/:id', ({ params, body }) => {
      const task = db().tasks.find((t) => t.id === params.id);
      if (!task) throw new ApiError(404, 'Task not found');
      const prev: TaskStatus = task.status;
      Object.assign(task, body, { updatedAt: new Date().toISOString() });
      if (body.status && body.status !== prev) task.completedAt = body.status === 'done' ? task.updatedAt : undefined;
      return task;
    });
    this.on('DELETE', '/tasks/:id', ({ params }) => {
      db().tasks = db().tasks.filter((t) => t.id !== params.id);
      return { id: params.id };
    }, { adminOnly: true });

    this.on('GET', '/calls', () => db().calls);
    this.on('POST', '/calls/:id/check', ({ params }) => {
      const call = db().calls.find((c) => c.id === params.id);
      if (!call) throw new ApiError(404, 'Call not found');
      const score = db().callScores[call.id];
      call.result = { decision: score >= SYNTHETIC_THRESHOLD ? 'synthetic' : 'bona_fide', score, checkedAt: new Date().toISOString() };
      return call;
    });

    this.on('GET', '/analytics/summary', (): AnalyticsSummary => {
      const { tasks, projects, calls } = db();
      const channels: AudioChannel[] = ['Clean', 'G.711', 'GSM'];
      const countCalls = (decision: string, channel?: AudioChannel) =>
        calls.filter((c) => c.result?.decision === decision && (!channel || c.channel === channel)).length;
      const statuses: TaskStatus[] = ['todo', 'in_progress', 'review', 'done'];
      const days = Array.from({ length: 14 }, (_, i) => {
        const d = new Date();
        d.setHours(0, 0, 0, 0);
        d.setDate(d.getDate() - (13 - i));
        return d;
      });
      const sameDay = (iso: string | undefined, d: Date) => !!iso && new Date(iso).toDateString() === d.toDateString();
      return {
        totals: {
          projects: projects.length,
          tasks: tasks.length,
          completed: tasks.filter((t) => t.status === 'done').length,
          checkedCalls: calls.filter((c) => c.result).length,
          syntheticCalls: countCalls('synthetic'),
        },
        byStatus: statuses.map((status) => ({ status, count: tasks.filter((t) => t.status === status).length })),
        byProject: projects.map((p) => ({
          projectId: p.id, name: p.name, color: p.color,
          open: tasks.filter((t) => t.projectId === p.id && t.status !== 'done').length,
          done: tasks.filter((t) => t.projectId === p.id && t.status === 'done').length,
        })),
        byChannel: channels.map((channel) => ({ channel, bonaFide: countCalls('bona_fide', channel), synthetic: countCalls('synthetic', channel) })),
        completionTrend: days.map((d) => ({
          date: d.toISOString().slice(5, 10),
          completed: tasks.filter((t) => sameDay(t.completedAt, d)).length,
          created: tasks.filter((t) => sameDay(t.createdAt, d)).length,
        })),
      };
    });

    this.on('GET', '/notifications', () => db().notifications);
    this.on('POST', '/notifications', ({ body }) => this.pushNotification(body));
    this.on('PATCH', '/notifications/:id', ({ params, body }) => {
      const n = db().notifications.find((x) => x.id === params.id);
      if (!n) throw new ApiError(404, 'Notification not found');
      n.read = body.read ?? n.read;
      return n;
    });
    this.on('POST', '/notifications/read-all', () => {
      db().notifications.forEach((n) => (n.read = true));
      return db().notifications;
    });
  }
}
