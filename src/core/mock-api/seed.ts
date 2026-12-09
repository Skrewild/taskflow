import type { AppNotification, AudioChannel, CallRecord, Project, Task, TaskPriority, TaskStatus, User } from '../api/types';

export interface MockDb {
  users: Array<User & { password: string }>;
  projects: Project[];
  tasks: Task[];
  calls: CallRecord[];
  callScores: Record<string, number>;
  notifications: AppNotification[];
  sessions: Record<string, string>;
}

export const SYNTHETIC_THRESHOLD = 0.5;

const day = 24 * 60 * 60 * 1000;
const iso = (offsetDays: number) => new Date(Date.now() + offsetDays * day).toISOString();

function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

export function createSeed(): MockDb {
  const rand = rng(42);
  const users: MockDb['users'] = [
    { id: 'u1', name: 'Sanzhar Duisekeshev', email: 'admin@taskflow.dev', password: 'admin123', role: 'admin', avatarColor: '#6366f1', title: "Master's Student" },
    { id: 'u2', name: 'Call Operator', email: 'user@taskflow.dev', password: 'user123', role: 'user', avatarColor: '#10b981', title: 'Call Centre Operator' },
    { id: 'u3', name: 'Test User', email: 'test@taskflow.dev', password: 'test123', role: 'user', avatarColor: '#f59e0b', title: 'Tester' },
  ];

  const projects: Project[] = [
    { id: 'p1', name: 'Literature Review', description: 'Speech synthesis, voice conversion and existing detection methods; datasets and metrics.', status: 'active', color: '#6366f1', ownerId: 'u1', dueDate: '2027-02-13', createdAt: '2026-10-30' },
    { id: 'p2', name: 'Spectral Features', description: 'Extraction and comparison of MFCC, LFCC, CQCC and spectrograms.', status: 'planned', color: '#10b981', ownerId: 'u1', dueDate: '2027-05-29', createdAt: '2026-10-30' },
    { id: 'p3', name: 'Telephone Channel', description: 'Simulation of 8 kHz audio, G.711 and GSM codecs and background noise.', status: 'planned', color: '#f59e0b', ownerId: 'u1', dueDate: '2027-05-29', createdAt: '2026-10-30' },
    { id: 'p4', name: 'Detection Model', description: 'Combined spectral features with a lightweight classifier; GMM and LCNN baselines.', status: 'planned', color: '#ef4444', ownerId: 'u1', dueDate: '2027-11-08', createdAt: '2026-10-30' },
    { id: 'p5', name: 'Verification Module', description: 'Module that checks a call recording and returns a bona fide or synthetic decision.', status: 'planned', color: '#0ea5e9', ownerId: 'u1', dueDate: '2028-02-14', createdAt: '2026-10-30' },
  ];

  const plan: Array<[projectId: string, title: string, status: TaskStatus, priority: TaskPriority]> = [
    ['p1', 'Formulate aim and tasks of the research', 'done', 'high'],
    ['p1', 'Select ASVspoof 2019 LA and 2021 LA datasets', 'done', 'high'],
    ['p1', 'Review TTS and voice conversion methods', 'in_progress', 'high'],
    ['p1', 'Review countermeasures from ASVspoof', 'in_progress', 'medium'],
    ['p1', 'Describe EER and accuracy metrics', 'review', 'medium'],
    ['p1', 'Write the structure of the thesis', 'todo', 'medium'],
    ['p2', 'Set up Python and librosa environment', 'done', 'medium'],
    ['p2', 'Extract MFCC features', 'in_progress', 'high'],
    ['p2', 'Extract LFCC features', 'todo', 'high'],
    ['p2', 'Extract CQCC features', 'todo', 'medium'],
    ['p2', 'Compare features by EER', 'todo', 'medium'],
    ['p3', 'Resample audio to 8 kHz', 'review', 'medium'],
    ['p3', 'Apply G.711 codec with FFmpeg', 'todo', 'high'],
    ['p3', 'Apply GSM codec with FFmpeg', 'todo', 'medium'],
    ['p3', 'Add background noise', 'todo', 'low'],
    ['p4', 'Train GMM baseline', 'todo', 'high'],
    ['p4', 'Train LCNN baseline', 'todo', 'high'],
    ['p4', 'Combine spectral features', 'todo', 'high'],
    ['p4', 'Evaluate on clean and telephone data', 'todo', 'medium'],
    ['p5', 'Design the user interface', 'done', 'medium'],
    ['p5', 'Define the REST API contract', 'review', 'medium'],
    ['p5', 'Connect the detection model', 'todo', 'high'],
  ];

  const tasks: Task[] = plan.map(([projectId, title, status, priority], i) => {
    const created = -Math.floor(rand() * 8) - 6;
    return {
      id: `t${i + 1}`,
      projectId,
      title,
      description: '',
      status,
      priority,
      assigneeId: 'u1',
      estimate: [1, 2, 3, 5, 8][Math.floor(rand() * 5)],
      createdAt: iso(created),
      updatedAt: iso(created),
      completedAt: status === 'done' ? iso(created + 1 + Math.floor(rand() * 5)) : undefined,
    };
  });

  const recordings: Array<[channel: AudioChannel, durationSec: number, score: number, checked: boolean]> = [
    ['G.711', 42, 0.08, true], ['G.711', 18, 0.93, true], ['GSM', 65, 0.21, true], ['Clean', 30, 0.04, true],
    ['GSM', 24, 0.81, true], ['Clean', 12, 0.97, true], ['G.711', 51, 0.15, true], ['GSM', 37, 0.34, true],
    ['G.711', 27, 0.88, false], ['GSM', 58, 0.12, false], ['Clean', 15, 0.06, false], ['GSM', 33, 0.74, false],
  ];
  const callScores: MockDb['callScores'] = {};
  const calls: CallRecord[] = recordings.map(([channel, durationSec, score, checked], i) => {
    const id = `c${i + 1}`;
    const recordedAt = iso(-recordings.length + i);
    callScores[id] = score;
    return {
      id,
      fileName: `call_${String(i + 1).padStart(3, '0')}.wav`,
      channel,
      durationSec,
      recordedAt,
      result: checked ? { decision: score >= SYNTHETIC_THRESHOLD ? 'synthetic' : 'bona_fide', score, checkedAt: recordedAt } : undefined,
    };
  });

  const notifications: AppNotification[] = [
    { id: 'n1', kind: 'info', title: 'Welcome to TaskFlow', message: 'Research projects and call recordings are ready.', read: false, createdAt: iso(-2) },
    { id: 'n2', kind: 'warning', title: 'Synthetic speech detected', message: 'call_006.wav was marked as synthetic.', read: false, createdAt: iso(-1) },
    { id: 'n3', kind: 'success', title: 'Task completed', message: 'ASVspoof 2019 LA and 2021 LA datasets were selected.', read: true, createdAt: iso(-5) },
  ];

  return { users, projects, tasks, calls, callScores, notifications, sessions: {} };
}
