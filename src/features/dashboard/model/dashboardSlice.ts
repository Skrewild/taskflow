import { createSlice } from '@reduxjs/toolkit';

export interface DashboardState { revision: number; lastInvalidatedBy: string | null }
const initialState: DashboardState = { revision: 0, lastInvalidatedBy: null };

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,
  reducers: {
    analyticsInvalidated: (s, a: { payload: string }) => { s.revision += 1; s.lastInvalidatedBy = a.payload; },
  },
});

export const { analyticsInvalidated } = dashboardSlice.actions;
export const dashboardReducer = dashboardSlice.reducer;
export const selectAnalyticsRevision = (s: { dashboard: DashboardState }) => s.dashboard.revision;
