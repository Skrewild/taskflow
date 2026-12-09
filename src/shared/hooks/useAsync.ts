import { useCallback, useEffect, useReducer, useRef } from 'react';
import { toErrorMessage } from '@core/http/HttpClient';
import type { RequestStatus } from '../lib/async';

interface State<T> { status: RequestStatus; data: T | null; error: string | null }
type Action<T> = { type: 'start' } | { type: 'success'; data: T } | { type: 'failure'; error: string };

function reducer<T>(state: State<T>, action: Action<T>): State<T> {
  switch (action.type) {
    case 'start': return { ...state, status: 'loading', error: null };
    case 'success': return { status: 'succeeded', data: action.data, error: null };
    case 'failure': return { ...state, status: 'failed', error: action.error };
  }
}

export function useAsync<T>(fn: () => Promise<T>, deps: unknown[]) {
  const [state, dispatch] = useReducer(reducer<T>, { status: 'idle', data: null, error: null });
  const callId = useRef(0);

  const run = useCallback(() => {
    const id = ++callId.current;
    dispatch({ type: 'start' });
    fn().then(
      (data) => id === callId.current && dispatch({ type: 'success', data }),
      (err) => id === callId.current && dispatch({ type: 'failure', error: toErrorMessage(err) }),
    );
  }, deps);

  useEffect(() => {
    run();
    return () => { callId.current++; };
  }, [run]);

  return { ...state, reload: run, isLoading: state.status === 'loading' };
}
