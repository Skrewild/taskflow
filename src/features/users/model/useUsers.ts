import { useMemo, useState } from 'react';
import type { Role } from '@core/api/types';
import { useServices } from '@core/di/ServicesContext';
import { toErrorMessage } from '@core/http/HttpClient';
import { useAsync } from '@shared/hooks/useAsync';
import { createUsersApi } from '../api/usersApi';

export function useUsers() {
  const { http } = useServices();
  const api = useMemo(() => createUsersApi(http), [http]);
  const users = useAsync(() => api.list(), [api]);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const changeRole = async (id: string, role: Role) => {
    setSavingId(id);
    setSaveError(null);
    try {
      await api.setRole(id, role);
      users.reload();
    } catch (e) {
      setSaveError(toErrorMessage(e));
    } finally {
      setSavingId(null);
    }
  };

  return { users, savingId, saveError, changeRole };
}
