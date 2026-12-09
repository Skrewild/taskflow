import { createAsyncThunk, createEntityAdapter, createSelector, createSlice } from '@reduxjs/toolkit';
import type { Project, Task, TaskStatus, User } from '@core/api/types';
import { initialRequestState, type RequestState } from '@shared/lib/async';
import { toRejectPayload, type RejectPayload } from '@shared/lib/store';
import type { NewTaskInput, ProjectsApi } from '../api/projectsApi';

export interface ProjectsDeps { projectsApi: ProjectsApi }
const createThunk = createAsyncThunk.withTypes<{ extra: ProjectsDeps; rejectValue: RejectPayload; state: WithProjects }>();

const projectsAdapter = createEntityAdapter<Project>({ sortComparer: (a, b) => a.dueDate.localeCompare(b.dueDate) || a.name.localeCompare(b.name) });
const tasksAdapter = createEntityAdapter<Task>({ sortComparer: (a, b) => b.updatedAt.localeCompare(a.updatedAt) });

export interface ProjectsState {
  projects: ReturnType<typeof projectsAdapter.getInitialState>;
  tasks: ReturnType<typeof tasksAdapter.getInitialState>;
  members: User[];
  listRequest: RequestState;
  taskRequests: Record<string, RequestState>;
  createRequest: RequestState;
  pendingTaskIds: string[];
  lastError: string | null;
}

const initialState: ProjectsState = {
  projects: projectsAdapter.getInitialState(),
  tasks: tasksAdapter.getInitialState(),
  members: [],
  listRequest: initialRequestState,
  taskRequests: {},
  createRequest: initialRequestState,
  pendingTaskIds: [],
  lastError: null,
};

export const fetchProjects = createThunk('projects/fetchAll', async (_: void, { extra, rejectWithValue }) => {
  try {
    const [projects, members] = await Promise.all([extra.projectsApi.list(), extra.projectsApi.members()]);
    return { projects, members };
  } catch (e) { return rejectWithValue(toRejectPayload(e)); }
});

export const fetchProjectTasks = createThunk('projects/fetchTasks', async (projectId: string, { extra, rejectWithValue }) => {
  try { return await extra.projectsApi.tasks(projectId); } catch (e) { return rejectWithValue(toRejectPayload(e)); }
});

export const createTask = createThunk('projects/createTask', async (arg: { projectId: string; input: NewTaskInput }, { extra, rejectWithValue }) => {
  try { return await extra.projectsApi.createTask(arg.projectId, arg.input); } catch (e) { return rejectWithValue(toRejectPayload(e)); }
});

export const changeTaskStatus = createThunk(
  'projects/changeTaskStatus',
  async (arg: { taskId: string; status: TaskStatus; previous: TaskStatus }, { extra, rejectWithValue }) => {
    try { return await extra.projectsApi.updateTask(arg.taskId, { status: arg.status }); } catch (e) { return rejectWithValue(toRejectPayload(e)); }
  },
  { condition: (arg, { getState }) => !getState().projects.pendingTaskIds.includes(arg.taskId) },
);

export const deleteTask = createThunk('projects/deleteTask', async (taskId: string, { extra, rejectWithValue }) => {
  try { await extra.projectsApi.deleteTask(taskId); return taskId; } catch (e) { return rejectWithValue(toRejectPayload(e)); }
});

const projectsSlice = createSlice({
  name: 'projects',
  initialState,
  reducers: {
    errorDismissed: (s) => { s.lastError = null; },
  },
  extraReducers: (b) => {
    b.addCase(fetchProjects.pending, (s) => { s.listRequest = { status: 'loading', error: null }; })
      .addCase(fetchProjects.fulfilled, (s, a) => {
        projectsAdapter.setAll(s.projects, a.payload.projects);
        s.members = a.payload.members;
        s.listRequest = { status: 'succeeded', error: null };
      })
      .addCase(fetchProjects.rejected, (s, a) => { s.listRequest = { status: 'failed', error: a.payload?.message ?? 'Failed to load projects' }; })

      .addCase(fetchProjectTasks.pending, (s, a) => { s.taskRequests[a.meta.arg] = { status: 'loading', error: null }; })
      .addCase(fetchProjectTasks.fulfilled, (s, a) => {
        const stale = Object.values(s.tasks.entities).filter((t) => t.projectId === a.meta.arg).map((t) => t.id);
        tasksAdapter.removeMany(s.tasks, stale);
        tasksAdapter.upsertMany(s.tasks, a.payload);
        s.taskRequests[a.meta.arg] = { status: 'succeeded', error: null };
      })
      .addCase(fetchProjectTasks.rejected, (s, a) => { s.taskRequests[a.meta.arg] = { status: 'failed', error: a.payload?.message ?? 'Failed to load tasks' }; })

      .addCase(createTask.pending, (s) => { s.createRequest = { status: 'loading', error: null }; })
      .addCase(createTask.fulfilled, (s, a) => { tasksAdapter.addOne(s.tasks, a.payload); s.createRequest = { status: 'succeeded', error: null }; })
      .addCase(createTask.rejected, (s, a) => { s.createRequest = { status: 'failed', error: a.payload?.message ?? 'Failed to create task' }; })

      .addCase(changeTaskStatus.pending, (s, a) => {
        s.pendingTaskIds.push(a.meta.arg.taskId);
        tasksAdapter.updateOne(s.tasks, { id: a.meta.arg.taskId, changes: { status: a.meta.arg.status } });
      })
      .addCase(changeTaskStatus.fulfilled, (s, a) => {
        s.pendingTaskIds = s.pendingTaskIds.filter((id) => id !== a.meta.arg.taskId);
        tasksAdapter.upsertOne(s.tasks, a.payload);
      })
      .addCase(changeTaskStatus.rejected, (s, a) => {
        if (a.meta.condition) return;
        s.pendingTaskIds = s.pendingTaskIds.filter((id) => id !== a.meta.arg.taskId);
        tasksAdapter.updateOne(s.tasks, { id: a.meta.arg.taskId, changes: { status: a.meta.arg.previous } });
        s.lastError = `Could not move task: ${a.payload?.message ?? 'unknown error'}`;
      })

      .addCase(deleteTask.fulfilled, (s, a) => { tasksAdapter.removeOne(s.tasks, a.payload); })
      .addCase(deleteTask.rejected, (s, a) => { s.lastError = a.payload?.message ?? 'Failed to delete task'; });
  },
});

export const { errorDismissed } = projectsSlice.actions;
export const projectsReducer = projectsSlice.reducer;

export type WithProjects = { projects: ProjectsState };
const projectSelectors = projectsAdapter.getSelectors((s: WithProjects) => s.projects.projects);
const taskSelectors = tasksAdapter.getSelectors((s: WithProjects) => s.projects.tasks);

export const selectAllProjects = projectSelectors.selectAll;
export const selectProjectById = projectSelectors.selectById;
export const selectProjectsRequest = (s: WithProjects) => s.projects.listRequest;
export const selectMembers = (s: WithProjects) => s.projects.members;
export const selectTaskRequest = (s: WithProjects, projectId: string) => s.projects.taskRequests[projectId] ?? initialRequestState;
export const selectCreateRequest = (s: WithProjects) => s.projects.createRequest;
export const selectPendingTaskIds = (s: WithProjects) => s.projects.pendingTaskIds;
export const selectProjectsError = (s: WithProjects) => s.projects.lastError;
export const selectTaskById = taskSelectors.selectById;

export const makeSelectBoard = () =>
  createSelector([taskSelectors.selectAll, (_: WithProjects, projectId: string) => projectId], (tasks, projectId) => {
    const board: Record<TaskStatus, Task[]> = { todo: [], in_progress: [], review: [], done: [] };
    for (const t of tasks) if (t.projectId === projectId) board[t.status].push(t);
    return board;
  });
