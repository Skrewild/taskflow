import { createListenerMiddleware, isAnyOf, isRejected, type ThunkDispatch, type UnknownAction } from '@reduxjs/toolkit';
import type { Task, TaskStatus } from '@core/api/types';
import { sessionExpired } from '@features/auth';
import { changeTaskStatus, createTask, deleteTask, selectProjectById } from '@features/projects';
import { checkCall } from '@features/calls';
import { analyticsInvalidated } from '@features/dashboard';
import { pushNotification, toastShown } from '@features/notifications';
import type { RejectPayload } from '@shared/lib/store';
import { applyMockSettings } from './mockSettings';
import type { AppServices, ThunkExtra } from './services';
import type { RootState } from './store';

const LABEL: Record<TaskStatus, string> = { todo: 'To do', in_progress: 'In progress', review: 'Review', done: 'Done' };

export function createListenerMiddlewareFor(services: AppServices) {
  const lm = createListenerMiddleware<RootState, ThunkDispatch<RootState, ThunkExtra, UnknownAction>>();

  lm.startListening({
    matcher: isAnyOf(changeTaskStatus.fulfilled, createTask.fulfilled, deleteTask.fulfilled),
    effect: async (action, api) => {
      const state = api.getState();
      let title: string, message: string, kind: 'info' | 'success' = 'info';

      if (changeTaskStatus.fulfilled.match(action)) {
        const t: Task = action.payload;
        const project = selectProjectById(state, t.projectId)?.name ?? 'project';
        title = t.status === 'done' ? 'Task completed' : 'Task moved';
        message = `“${t.title}” → ${LABEL[t.status]} in ${project}`;
        if (t.status === 'done') kind = 'success';
      } else if (createTask.fulfilled.match(action)) {
        title = 'Task created';
        message = `“${action.payload.title}” was added`;
      } else {
        title = 'Task deleted';
        message = 'A task was removed';
      }

      api.dispatch(analyticsInvalidated(title));
      if (state.settings.showToasts) api.dispatch(toastShown(kind, message));
      if (state.settings.notifyOnTaskChanges) await api.dispatch(pushNotification({ kind, title, message }));
    },
  });

  lm.startListening({
    actionCreator: checkCall.fulfilled,
    effect: async (action, api) => {
      const { fileName, result } = action.payload;
      const synthetic = result?.decision === 'synthetic';
      const kind = synthetic ? 'warning' : 'success';
      const title = synthetic ? 'Synthetic speech detected' : 'Call verified';
      const message = `${fileName}: ${synthetic ? 'synthetic' : 'bona fide'}, score ${result?.score.toFixed(2)}`;
      const { settings } = api.getState();

      api.dispatch(analyticsInvalidated(title));
      if (settings.showToasts) api.dispatch(toastShown(kind, message));
      if (settings.notifyOnTaskChanges) await api.dispatch(pushNotification({ kind, title, message }));
    },
  });

  lm.startListening({
    actionCreator: changeTaskStatus.rejected,
    effect: (action, api) => {
      if (!action.meta.condition) api.dispatch(toastShown('error', `Move reverted: ${action.payload?.message ?? 'error'}`));
    },
  });

  lm.startListening({
    predicate: (action, state) => isRejected(action) && (action.payload as RejectPayload | undefined)?.status === 401 && state.auth.user !== null,
    effect: (_, api) => {
      services.thunkExtra.tokenStore.clear();
      api.dispatch(sessionExpired());
    },
  });

  lm.startListening({
    predicate: (action) => action.type.startsWith('settings/'),
    effect: (_, api) => {
      const settings = api.getState().settings;
      services.storage.set('settings', settings);
      applyMockSettings(services.mock, settings);
    },
  });

  return lm;
}
