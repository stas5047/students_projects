import { create } from 'zustand';
import {
  createDependencyApi,
  deleteDependencyApi,
  type DependencyDto,
} from '@/api/dependencies.api';
import type { CreateDependencyInput } from '@students-projects/shared';

interface DependencyState {
  createDependency: (projectId: string, data: CreateDependencyInput) => Promise<DependencyDto>;
  deleteDependency: (id: string) => Promise<void>;
}

export const useDependencyStore = create<DependencyState>()(() => ({
  createDependency: (projectId, data) => createDependencyApi(projectId, data),
  deleteDependency: (id) => deleteDependencyApi(id),
}));
