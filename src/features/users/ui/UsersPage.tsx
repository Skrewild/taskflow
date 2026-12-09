import { AsyncView, Card } from '@shared/ui';
import { useDocumentTitle } from '@shared/hooks/useDocumentTitle';
import { useUsers } from '../model/useUsers';
import { UsersTable } from './UsersTable';

export function UsersPage({ currentUserId }: { currentUserId?: string }) {
  useDocumentTitle('Users');
  const { users, savingId, saveError, changeRole } = useUsers();

  return (
    <div className="page page--narrow">
      <h1>Users</h1>
      {saveError && <div className="banner banner--error" role="alert">{saveError}</div>}
      <Card>
        <AsyncView status={users.status} error={users.error} hasData={!!users.data} onRetry={users.reload} loadingLabel="Loading users…">
          <UsersTable users={users.data ?? []} currentUserId={currentUserId} savingId={savingId} onRoleChange={changeRole} />
        </AsyncView>
      </Card>
    </div>
  );
}
