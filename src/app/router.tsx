import { lazy, Suspense, type ReactNode } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { Spinner } from '@shared/ui';
import { LoginPage, RequireAdmin, RequireAuth, selectCurrentUser, selectIsAdmin } from '@features/auth';
import { AppLayout } from './layout/AppLayout';
import { useAppSelector } from './hooks';

const DashboardPage = lazy(() => import('@features/dashboard/pages').then((m) => ({ default: m.DashboardPage })));
const ProjectsPage = lazy(() => import('@features/projects/pages').then((m) => ({ default: m.ProjectsPage })));
const ProjectBoardPage = lazy(() => import('@features/projects/pages').then((m) => ({ default: m.ProjectBoardPage })));
const CallsPage = lazy(() => import('@features/calls/pages').then((m) => ({ default: m.CallsPage })));
const NotificationsPage = lazy(() => import('@features/notifications/pages').then((m) => ({ default: m.NotificationsPage })));
const SettingsPage = lazy(() => import('@features/settings/pages').then((m) => ({ default: m.SettingsPage })));
const ProfilePage = lazy(() => import('@features/auth/pages').then((m) => ({ default: m.ProfilePage })));

const UsersPage = lazy(() => import('@features/users/pages').then((m) => ({ default: m.UsersPage })));

const page = (el: ReactNode) => <Suspense fallback={<Spinner />}>{el}</Suspense>;

function Dashboard() {
  const user = useAppSelector(selectCurrentUser);
  return <DashboardPage greetingName={user?.name.split(' ')[0]} />;
}

function ProjectBoard() {
  return <ProjectBoardPage canManageTasks={useAppSelector(selectIsAdmin)} />;
}

function Users() {
  return <UsersPage currentUserId={useAppSelector(selectCurrentUser)?.id} />;
}

export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  {
    path: '/',
    element: <RequireAuth><AppLayout /></RequireAuth>,
    children: [
      { index: true, element: page(<Dashboard />) },
      { path: 'projects', element: page(<ProjectsPage />) },
      { path: 'projects/:projectId', element: page(<ProjectBoard />) },
      { path: 'calls', element: page(<CallsPage />) },
      { path: 'users', element: <RequireAdmin>{page(<Users />)}</RequireAdmin> },
      { path: 'notifications', element: page(<NotificationsPage />) },
      { path: 'settings', element: page(<SettingsPage />) },
      { path: 'profile', element: page(<ProfilePage />) },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
]);
