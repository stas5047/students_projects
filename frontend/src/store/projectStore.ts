import { create } from 'zustand';
import {
  createProjectApi,
  deleteProjectApi,
  joinProjectApi,
  updateProjectApi,
  type JoinResponse,
  type ProjectDto,
} from '@/api/projects.api';
import type { CreateProjectInput, UpdateProjectInput } from '@students-projects/shared';

interface ProjectState {
  activeProjectId: string | null;
  setActiveProjectId: (id: string | null) => void;
  createProject: (data: CreateProjectInput) => Promise<ProjectDto>;
  updateProject: (id: string, data: UpdateProjectInput) => Promise<ProjectDto>;
  deleteProject: (id: string) => Promise<void>;
  joinProject: (id: string) => Promise<JoinResponse>;
}

export const useProjectStore = create<ProjectState>()((set) => ({
  activeProjectId: null,
  setActiveProjectId: (id) => set({ activeProjectId: id }),
  createProject: (data) => createProjectApi(data),
  updateProject: (id, data) => updateProjectApi(id, data),
  deleteProject: (id) => deleteProjectApi(id),
  joinProject: (id) => joinProjectApi(id),
}));
