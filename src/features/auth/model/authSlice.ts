import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { User } from '@core/api/types';
import { initialRequestState, type RequestState } from '@shared/lib/async';
import { toRejectPayload, type RejectPayload } from '@shared/lib/store';
import type { AuthApi, TokenStore } from '../api/authApi';

export interface AuthDeps { authApi: AuthApi; tokenStore: TokenStore }

const createThunk = createAsyncThunk.withTypes<{ extra: AuthDeps; rejectValue: RejectPayload }>();

export interface AuthState {
  user: User | null;
  session: RequestState;
  profile: RequestState;
}

const initialState: AuthState = { user: null, session: initialRequestState, profile: initialRequestState };

export const login = createThunk('auth/login', async (creds: { email: string; password: string }, { extra, rejectWithValue }) => {
  try {
    const { token, user } = await extra.authApi.login(creds.email, creds.password);
    extra.tokenStore.set(token);
    return user;
  } catch (e) {
    return rejectWithValue(toRejectPayload(e));
  }
});

export const restoreSession = createThunk('auth/restoreSession', async (_: void, { extra, rejectWithValue }) => {
  if (!extra.tokenStore.get()) return null;
  for (let attempt = 1; ; attempt++) {
    try {
      return await extra.authApi.me();
    } catch (e) {
      const payload = toRejectPayload(e);
      if (payload.status === 401 || attempt >= 3) {
        if (payload.status === 401) extra.tokenStore.clear();
        return rejectWithValue(payload);
      }
    }
  }
});

export const logout = createThunk('auth/logout', async (_: void, { extra }) => {
  await extra.authApi.logout().catch(() => undefined);
  extra.tokenStore.clear();
});

export const updateProfile = createThunk('auth/updateProfile', async (patch: Parameters<AuthApi['updateProfile']>[0], { extra, rejectWithValue }) => {
  try {
    return await extra.authApi.updateProfile(patch);
  } catch (e) {
    return rejectWithValue(toRejectPayload(e));
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    sessionExpired: (state) => {
      state.user = null;
      state.session = { status: 'failed', error: 'Your session has expired. Please sign in again.' };
    },
    profileStatusReset: (state) => { state.profile = initialRequestState; },
  },
  extraReducers: (b) => {
    b.addCase(login.pending, (s) => { s.session = { status: 'loading', error: null }; })
      .addCase(login.fulfilled, (s, a) => { s.user = a.payload; s.session = { status: 'succeeded', error: null }; })
      .addCase(login.rejected, (s, a) => { s.session = { status: 'failed', error: a.payload?.message ?? 'Login failed' }; })
      .addCase(restoreSession.pending, (s) => { s.session = { status: 'loading', error: null }; })
      .addCase(restoreSession.fulfilled, (s, a) => { s.user = a.payload; s.session = { status: a.payload ? 'succeeded' : 'idle', error: null }; })
      .addCase(restoreSession.rejected, (s) => { s.session = initialRequestState; })
      .addCase(logout.fulfilled, (s) => { s.user = null; s.session = initialRequestState; })
      .addCase(updateProfile.pending, (s) => { s.profile = { status: 'loading', error: null }; })
      .addCase(updateProfile.fulfilled, (s, a) => { s.user = a.payload; s.profile = { status: 'succeeded', error: null }; })
      .addCase(updateProfile.rejected, (s, a) => { s.profile = { status: 'failed', error: a.payload?.message ?? 'Update failed' }; });
  },
});

export const { sessionExpired, profileStatusReset } = authSlice.actions;
export const authReducer = authSlice.reducer;

type WithAuth = { auth: AuthState };
export const selectCurrentUser = (s: WithAuth) => s.auth.user;
export const selectIsAuthenticated = (s: WithAuth) => s.auth.user !== null;
export const selectIsAdmin = (s: WithAuth) => s.auth.user?.role === 'admin';
export const selectSession = (s: WithAuth) => s.auth.session;
export const selectProfileRequest = (s: WithAuth) => s.auth.profile;
