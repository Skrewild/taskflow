import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Avatar, Badge } from '@shared/ui';
import { logout, selectCurrentUser, selectIsAdmin } from '@features/auth';
import { NotificationBell } from '@features/notifications';
import { useAppDispatch, useAppSelector } from '../hooks';

const NAV = [
  { to: '/', label: 'Dashboard', icon: '▦', end: true },
  { to: '/projects', label: 'Projects', icon: '▤' },
  { to: '/calls', label: 'Calls', icon: '☏' },
  { to: '/users', label: 'Users', icon: '☺', adminOnly: true },
  { to: '/notifications', label: 'Notifications', icon: '✉' },
  { to: '/settings', label: 'Settings', icon: '⚙' },
];

export function AppLayout() {
  const user = useAppSelector(selectCurrentUser);
  const isAdmin = useAppSelector(selectIsAdmin);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand"><span className="brand__logo">◆</span> TaskFlow</div>
        <nav>
          {NAV.filter((n) => !n.adminOnly || isAdmin).map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => `nav-link ${isActive ? 'nav-link--active' : ''}`}>
              <span className="nav-link__icon">{n.icon}</span>{n.label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <div className="main">
        <header className="topbar">
          <div />
          <div className="topbar__right">
            <NotificationBell />
            {user && (
              <button className="user-chip" onClick={() => navigate('/profile')} title="Profile">
                <Avatar name={user.name} color={user.avatarColor} size={28} />
                <span>{user.name}</span>
                <Badge tone={isAdmin ? 'info' : 'neutral'}>{user.role}</Badge>
              </button>
            )}
            <button className="btn btn--ghost btn--sm" onClick={() => dispatch(logout())}>Sign out</button>
          </div>
        </header>
        <main className="content"><Outlet /></main>
      </div>
    </div>
  );
}
