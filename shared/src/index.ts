export { registerSchema, loginSchema } from './schemas/auth.schema';
export type { RegisterInput, LoginInput } from './schemas/auth.schema';

export { createProjectSchema, updateProjectSchema } from './schemas/project.schema';
export type { CreateProjectInput, UpdateProjectInput } from './schemas/project.schema';

export { createTaskSchema, updateTaskSchema, updateTaskStatusSchema } from './schemas/task.schema';
export type {
  CreateTaskInput,
  UpdateTaskInput,
  UpdateTaskStatusInput,
  TaskStatus,
} from './schemas/task.schema';

export { createDependencySchema } from './schemas/dependency.schema';
export type { CreateDependencyInput } from './schemas/dependency.schema';
