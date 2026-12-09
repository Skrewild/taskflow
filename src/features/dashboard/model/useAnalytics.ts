import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { useServices } from '@core/di/ServicesContext';
import { useAsync } from '@shared/hooks/useAsync';
import { createAnalyticsApi } from '../api/analyticsApi';
import { selectAnalyticsRevision } from './dashboardSlice';

export function useAnalytics() {
  const { http } = useServices();
  const api = useMemo(() => createAnalyticsApi(http), [http]);
  const revision = useSelector(selectAnalyticsRevision);
  return useAsync(() => api.summary(), [api, revision]);
}
