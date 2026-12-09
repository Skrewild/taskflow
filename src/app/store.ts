import { combineReducers, configureStore, type UnknownAction } from '@reduxjs/toolkit';
import { authReducer, logout, sessionExpired } from '@features/auth';
import { projectsReducer } from '@features/projects';
import { callsReducer } from '@features/calls';
import { dashboardReducer } from '@features/dashboard';
import { notificationsReducer } from '@features/notifications';
import { defaultSettings, settingsReducer, type SettingsState } from '@features/settings';
import type { AppServices } from './services';
import { createListenerMiddlewareFor } from './listeners';
import { applyMockSettings } from './mockSettings';

const combined = combineReducers({
  auth: authReducer,
  projects: projectsReducer,
  calls: callsReducer,
  dashboard: dashboardReducer,
  notifications: notificationsReducer,
  settings: settingsReducer,
});

export type RootState = ReturnType<typeof combined>;

const rootReducer = (state: RootState | undefined, action: UnknownAction): RootState => {
  if (logout.fulfilled.match(action) || sessionExpired.match(action)) {
    const auth = state && sessionExpired.match(action) ? authReducer(state.auth, action) : undefined;
    return combined({ settings: state?.settings, auth } as RootState, action);
  }
  return combined(state, action);
};

export function createAppStore(services: AppServices) {
  const listener = createListenerMiddlewareFor(services);
  const persisted = services.storage.get<SettingsState>('settings');

  const store = configureStore({
    reducer: rootReducer,
    preloadedState: { settings: { ...defaultSettings, ...persisted } } as Partial<RootState> as RootState,
    middleware: (getDefault) =>
      getDefault({ thunk: { extraArgument: services.thunkExtra } }).prepend(listener.middleware),
  });

  applyMockSettings(services.mock, store.getState().settings);
  return store;
}

export type AppStore = ReturnType<typeof createAppStore>;
export type AppDispatch = AppStore['dispatch'];
