import { createAsyncThunk, createEntityAdapter, createSlice } from '@reduxjs/toolkit';
import type { CallRecord } from '@core/api/types';
import { initialRequestState, type RequestState } from '@shared/lib/async';
import { toRejectPayload, type RejectPayload } from '@shared/lib/store';
import type { CallsApi } from '../api/callsApi';

export interface CallsDeps { callsApi: CallsApi }
const createThunk = createAsyncThunk.withTypes<{ extra: CallsDeps; rejectValue: RejectPayload; state: WithCalls }>();

const callsAdapter = createEntityAdapter<CallRecord>({ sortComparer: (a, b) => b.recordedAt.localeCompare(a.recordedAt) });

export interface CallsState {
  items: ReturnType<typeof callsAdapter.getInitialState>;
  request: RequestState;
  checkingIds: string[];
  lastError: string | null;
}

const initialState: CallsState = {
  items: callsAdapter.getInitialState(),
  request: initialRequestState,
  checkingIds: [],
  lastError: null,
};

export const fetchCalls = createThunk('calls/fetchAll', async (_: void, { extra, rejectWithValue }) => {
  try { return await extra.callsApi.list(); } catch (e) { return rejectWithValue(toRejectPayload(e)); }
});

export const checkCall = createThunk(
  'calls/check',
  async (id: string, { extra, rejectWithValue }) => {
    try { return await extra.callsApi.check(id); } catch (e) { return rejectWithValue(toRejectPayload(e)); }
  },
  { condition: (id, { getState }) => !getState().calls.checkingIds.includes(id) },
);

const callsSlice = createSlice({
  name: 'calls',
  initialState,
  reducers: {},
  extraReducers: (b) => {
    b.addCase(fetchCalls.pending, (s) => { s.request = { status: 'loading', error: null }; })
      .addCase(fetchCalls.fulfilled, (s, a) => {
        callsAdapter.setAll(s.items, a.payload);
        s.request = { status: 'succeeded', error: null };
      })
      .addCase(fetchCalls.rejected, (s, a) => { s.request = { status: 'failed', error: a.payload?.message ?? 'Failed to load calls' }; })

      .addCase(checkCall.pending, (s, a) => {
        s.checkingIds.push(a.meta.arg);
        s.lastError = null;
      })
      .addCase(checkCall.fulfilled, (s, a) => {
        s.checkingIds = s.checkingIds.filter((id) => id !== a.meta.arg);
        callsAdapter.upsertOne(s.items, a.payload);
      })
      .addCase(checkCall.rejected, (s, a) => {
        if (a.meta.condition) return;
        s.checkingIds = s.checkingIds.filter((id) => id !== a.meta.arg);
        s.lastError = `Could not check the call: ${a.payload?.message ?? 'unknown error'}`;
      });
  },
});

export const callsReducer = callsSlice.reducer;

export type WithCalls = { calls: CallsState };
const selectors = callsAdapter.getSelectors((s: WithCalls) => s.calls.items);
export const selectAllCalls = selectors.selectAll;
export const selectCallById = selectors.selectById;
export const selectCallsRequest = (s: WithCalls) => s.calls.request;
export const selectCheckingIds = (s: WithCalls) => s.calls.checkingIds;
export const selectCallsError = (s: WithCalls) => s.calls.lastError;
