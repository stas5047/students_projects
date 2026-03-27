import { create } from 'zustand';
import {
  createTaskApi,
  updateTaskApi,
  deleteTaskApi,
  updateTaskStatusApi,
  type TaskDto,
} from '@/api/tasks.api';
import type { CreateTaskInput, UpdateTaskInput, UpdateTaskStatusInput } from '@students-projects/shared';

interface TaskState {
  createTask: (projectId: string, data: CreateTaskInput) => Promise<TaskDto>;
  updateTask: (id: string, data: UpdateTaskInput) => Promise<TaskDto>;
  deleteTask: (id: string) => Promise<void>;
  updateTaskStatus: (id: string, data: UpdateTaskStatusInput) => Promise<TaskDto>;
}

export const useTaskStore = create<TaskState>()(() => ({
  createTask: (projectId, data) => createTaskApi(projectId, data),
  updateTask: (id, data) => updateTaskApi(id, data),
  deleteTask: (id) => deleteTaskApi(id),
  updateTaskStatus: (id, data) => updateTaskStatusApi(id, data),
}));
