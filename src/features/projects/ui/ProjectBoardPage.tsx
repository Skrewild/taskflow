import { useEffect, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { Link, useParams } from 'react-router-dom';
import { AsyncView, Badge, Card } from '@shared/ui';
import { formatDate } from '@shared/lib/format';
import { useDocumentTitle } from '@shared/hooks/useDocumentTitle';
import { useThunkDispatch } from '@shared/lib/store';
import {
  changeTaskStatus, createTask, deleteTask, errorDismissed, fetchProjects, fetchProjectTasks, makeSelectBoard,
  selectCreateRequest, selectMembers, selectPendingTaskIds, selectProjectById, selectProjectsError, selectTaskRequest,
  type WithProjects,
} from '../model/projectsSlice';
import { STATUS_LABEL } from '../model/filterProjects';
import { TaskBoard } from './TaskBoard';
import { NewTaskForm } from './NewTaskForm';

export function ProjectBoardPage({ canManageTasks }: { canManageTasks: boolean }) {
  const { projectId = '' } = useParams();
  const dispatch = useThunkDispatch();
  const selectBoard = useMemo(makeSelectBoard, []);

  const project = useSelector((s: WithProjects) => selectProjectById(s, projectId));
  const board = useSelector((s: WithProjects) => selectBoard(s, projectId));
  const request = useSelector((s: WithProjects) => selectTaskRequest(s, projectId));
  const members = useSelector(selectMembers);
  const pendingIds = useSelector(selectPendingTaskIds);
  const createReq = useSelector(selectCreateRequest);
  const error = useSelector(selectProjectsError);
  useDocumentTitle(project?.name ?? 'Project');

  useEffect(() => {
    if (!project) void dispatch(fetchProjects());
    void dispatch(fetchProjectTasks(projectId));
  }, [dispatch, projectId]);

  const hasTasks = Object.values(board).some((c) => c.length > 0);

  return (
    <div className="page">
      <div className="page__header">
        <div>
          <Link to="/projects" className="small">← All projects</Link>
          <h1 style={{ borderLeft: `6px solid ${project?.color ?? '#ccc'}`, paddingLeft: 12 }}>{project?.name ?? 'Loading…'}</h1>
          {project && <p className="muted">{project.description} · Due {formatDate(project.dueDate)} · <Badge>{STATUS_LABEL[project.status]}</Badge></p>}
        </div>
      </div>

      {error && (
        <div className="banner banner--error" role="alert">
          {error} <button className="link" onClick={() => dispatch(errorDismissed())}>Dismiss</button>
        </div>
      )}

      {canManageTasks && <Card>
        <NewTaskForm
          members={members}
          saving={createReq.status === 'loading'}
          error={createReq.status === 'failed' ? createReq.error : null}
          onSubmit={async (input) => createTask.fulfilled.match(await dispatch(createTask({ projectId, input })))}
        />
      </Card>}

      <AsyncView status={request.status} error={request.error} hasData={hasTasks} onRetry={() => dispatch(fetchProjectTasks(projectId))} loadingLabel="Loading tasks…">
        <TaskBoard
          board={board}
          members={members}
          pendingIds={pendingIds}
          canDelete={canManageTasks}
          onMove={(task, status) => dispatch(changeTaskStatus({ taskId: task.id, status, previous: task.status }))}
          onDelete={(task) => { if (confirm(`Delete “${task.title}”?`)) void dispatch(deleteTask(task.id)); }}
        />
      </AsyncView>
    </div>
  );
}
