import { createAsyncThunk, createEntityAdapter, createSlice, nanoid, type PayloadAction } from '@reduxjs/toolkit';
import type { AppNotification, NotificationKind } from '@core/api/types';
import { initialRequestState, type RequestState } from '@shared/lib/async';
import { toRejectPayload, type RejectPayload } from '@shared/lib/store';
import type { NewNotification, NotificationsApi } from '../api/notificationsApi';

export interface NotificationsDeps { notificationsApi: NotificationsApi }
const createThunk = createAsyncThunk.withTypes<{ extra: NotificationsDeps; rejectValue: RejectPayload }>();

const adapter = createEntityAdapter<AppNotification>({ sortComparer: (a, b) => b.createdAt.localeCompare(a.createdAt) });

export interface Toast { id: string; kind: NotificationKind | 'error'; text: string }

export interface NotificationsState {
  items: ReturnType<typeof adapter.getInitialState>;
  request: RequestState;
  toasts: Toast[];
}

const initialState: NotificationsState = { items: adapter.getInitialState(), request: initialRequestState, toasts: [] };

export const fetchNotifications = createThunk('notifications/fetch', async (_: void, { extra, rejectWithValue }) => {
  try { return await extra.notificationsApi.list(); } catch (e) { return rejectWithValue(toRejectPayload(e)); }
});
export const pushNotification = createThunk('notifications/push', async (n: NewNotification, { extra, rejectWithValue }) => {
  try { return await extra.notificationsApi.create(n); } catch (e) { return rejectWithValue(toRejectPayload(e)); }
});
export const markNotificationRead = createThunk('notifications/markRead', async (id: string, { extra, rejectWithValue }) => {
  try { return await extra.notificationsApi.markRead(id); } catch (e) { return rejectWithValue(toRejectPayload(e)); }
});
export const markAllNotificationsRead = createThunk('notifications/markAllRead', async (_: void, { extra, rejectWithValue }) => {
  try { return await extra.notificationsApi.markAllRead(); } catch (e) { return rejectWithValue(toRejectPayload(e)); }
});

const slice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    toastShown: {
      reducer: (s, a: PayloadAction<Toast>) => { s.toasts.push(a.payload); s.toasts = s.toasts.slice(-4); },
      prepare: (kind: Toast['kind'], text: string) => ({ payload: { id: nanoid(), kind, text } }),
    },
    toastDismissed: (s, a: PayloadAction<string>) => { s.toasts = s.toasts.filter((t) => t.id !== a.payload); },
  },
  extraReducers: (b) => {
    b.addCase(fetchNotifications.pending, (s) => { s.request = { status: 'loading', error: null }; })
      .addCase(fetchNotifications.fulfilled, (s, a) => { adapter.setAll(s.items, a.payload); s.request = { status: 'succeeded', error: null }; })
      .addCase(fetchNotifications.rejected, (s, a) => { s.request = { status: 'failed', error: a.payload?.message ?? 'Failed to load notifications' }; })
      .addCase(pushNotification.fulfilled, (s, a) => { adapter.addOne(s.items, a.payload); })
      .addCase(markNotificationRead.pending, (s, a) => { adapter.updateOne(s.items, { id: a.meta.arg, changes: { read: true } }); })
      .addCase(markAllNotificationsRead.pending, (s) => {
        adapter.updateMany(s.items, s.items.ids.map((id) => ({ id, changes: { read: true } })));
      });
  },
});

export const { toastShown, toastDismissed } = slice.actions;
export const notificationsReducer = slice.reducer;

type WithNotifications = { notifications: NotificationsState };
const sel = adapter.getSelectors((s: WithNotifications) => s.notifications.items);
export const selectAllNotifications = sel.selectAll;
export const selectUnreadCount = (s: WithNotifications) => sel.selectAll(s).filter((n) => !n.read).length;
export const selectNotificationsRequest = (s: WithNotifications) => s.notifications.request;
export const selectToasts = (s: WithNotifications) => s.notifications.toasts;
