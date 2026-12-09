export { createProjectsApi, type ProjectsApi } from './api/projectsApi';
export {
  projectsReducer, changeTaskStatus, createTask, deleteTask, fetchProjects, selectProjectById, selectTaskById,
  type ProjectsState, type ProjectsDeps,
} from './model/projectsSlice';
