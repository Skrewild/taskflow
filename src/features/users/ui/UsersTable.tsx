import type { Role, User } from '@core/api/types';
import { Avatar } from '@shared/ui';

export function UsersTable({ users, currentUserId, savingId, onRoleChange }: {
  users: User[];
  currentUserId?: string;
  savingId: string | null;
  onRoleChange: (id: string, role: Role) => void;
}) {
  return (
    <table className="table">
      <thead>
        <tr><th>Name</th><th>Email</th><th>Role</th></tr>
      </thead>
      <tbody>
        {users.map((u) => (
          <tr key={u.id}>
            <td><span className="table__user"><Avatar name={u.name} color={u.avatarColor} size={26} />{u.name}</span></td>
            <td>{u.email}</td>
            <td>
              <select
                className="input input--sm"
                aria-label={`Role of ${u.name}`}
                value={u.role}
                disabled={u.id === currentUserId || savingId !== null}
                onChange={(e) => onRoleChange(u.id, e.target.value as Role)}
              >
                <option value="admin">Admin</option>
                <option value="user">User</option>
              </select>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
