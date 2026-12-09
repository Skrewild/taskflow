export type RequestStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

export interface RequestState {
  status: RequestStatus;
  error: string | null;
}

export const initialRequestState: RequestState = { status: 'idle', error: null };
