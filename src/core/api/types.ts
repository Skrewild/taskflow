export type ID = string;

export type Role = 'admin' | 'user';

export interface User {
  id: ID;
  name: string;
  email: string;
  role: Role;
  avatarColor: string;
  title?: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export type ProjectStatus = 'planned' | 'active' | 'completed';

export interface Project {
  id: ID;
  name: string;
  description: string;
  status: ProjectStatus;
  color: string;
  ownerId: ID;
  dueDate: string;
  createdAt: string;
}

export type TaskStatus = 'todo' | 'in_progress' | 'review' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high';

export interface Task {
  id: ID;
  projectId: ID;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  assigneeId?: ID;
  estimate: number;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
}

export type AudioChannel = 'Clean' | 'G.711' | 'GSM';
export type CallDecision = 'bona_fide' | 'synthetic';

export interface CallRecord {
  id: ID;
  fileName: string;
  channel: AudioChannel;
  durationSec: number;
  recordedAt: string;
  result?: { decision: CallDecision; score: number; checkedAt: string };
}

export type NotificationKind = 'info' | 'success' | 'warning';

export interface AppNotification {
  id: ID;
  kind: NotificationKind;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface AnalyticsSummary {
  totals: { projects: number; tasks: number; completed: number; checkedCalls: number; syntheticCalls: number };
  byStatus: Array<{ status: TaskStatus; count: number }>;
  byProject: Array<{ projectId: ID; name: string; color: string; open: number; done: number }>;
  byChannel: Array<{ channel: AudioChannel; bonaFide: number; synthetic: number }>;
  completionTrend: Array<{ date: string; completed: number; created: number }>;
}
