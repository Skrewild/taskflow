import { useDispatch } from 'react-redux';
import type { ThunkDispatch, UnknownAction } from '@reduxjs/toolkit';
import { ApiError, toErrorMessage } from '@core/http/HttpClient';

export const useThunkDispatch = useDispatch.withTypes<ThunkDispatch<any, any, UnknownAction>>();

export interface RejectPayload {
  message: string;
  status?: number;
}

export const toRejectPayload = (err: unknown): RejectPayload => ({
  message: toErrorMessage(err),
  status: err instanceof ApiError ? err.status : undefined,
});
