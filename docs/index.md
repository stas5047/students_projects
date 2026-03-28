# index.md — Student Project Management Platform
# Last updated: Phase 11 (Docker — complete)
# SRS version: 1.0

> **Instructions for Claude Code:**
> After completing each phase from `ROADMAP.md`, update this file:
> - Mark newly created files with `✓ Phase N —` and their actual responsibility
> - Remove files that were not created or were renamed
> - Add any files created that were not in the original plan
> - Update the "Last updated" line above with the current phase number

---

## Project Root

```
students_projects/
├── package.json                         ✓ Phase 1 — npm workspaces root (workspaces: ["backend", "frontend", "shared"])
├── .gitignore                           ✓ Phase 1 — excludes .env, node_modules/, dist/, .idea/
├── .dockerignore                        ✓ Phase 11 — excludes node_modules/, dist/, src/generated/, .env, .git/ from Docker build context
├── docker-compose.yml                   ✓ Phase 11 — orchestrates db (postgres:16-alpine + healthcheck + named volume), backend (builds backend/Dockerfile), frontend (builds frontend/Dockerfile); single `docker compose up --build` launches everything
│
├── backend/                             NestJS REST API
│   ├── Dockerfile                       ✓ Phase 11 — Multi-stage: builder (npm ci, prisma generate, nest build/webpack); production (apk python3/make/g++ for bcrypt, npm ci, prisma generate for seed, copies dist + prisma/ + tsconfig files + entrypoint)
│   ├── docker-entrypoint.sh             ✓ Phase 11 — Container startup: prisma migrate deploy → prisma db seed → exec node dist/main
│   ├── nest-cli.json                    ✓ Phase 1 — NestJS CLI; webpack: true (resolves @backend/ aliases at bundle time)
│   ├── package.json                     ✓ Phase 1 — backend dependencies
│   ├── tsconfig.json                    ✓ Phase 1 — TypeScript config; paths: @backend/* → src/*
│   ├── prisma.config.ts                 ✓ Phase 10 — Prisma 7 config; defineConfig with DATABASE_URL, schema path, and seed command (ts-node --project tsconfig.seed.json)
│   ├── .env                             ✓ Phase 1 — DATABASE_URL, JWT_SECRET, PORT (not committed)
│   ├── .env.example                     ✓ Phase 1 — documented template (committed)
│   │
│   ├── jest.config.js                   ✓ Phase 6 — Jest config; ts-jest transformer; pathsToModuleNameMapper for @backend/* aliases; rootDir: src
│   ├── tsconfig.spec.json               ✓ Phase 6 — TypeScript config for Jest; extends tsconfig.json; types: ["jest","node"]; includes spec files excluded by main tsconfig
│   ├── tsconfig.seed.json               ✓ Phase 10 — TypeScript config for seed script; extends tsconfig.json; rootDir: "." to include prisma/ outside src/; used by ts-node
│   ├── prisma/
│   │   ├── schema.prisma                ✓ Phase 6 — Prisma schema; Role enum (STUDENT|TEACHER); TaskStatus enum (TODO|IN_PROGRESS|DONE|BLOCKED); User + Project + ProjectMembership (Ph2-3); Task model (Ph4); TaskDependency model (Ph5); TaskSubmission model (@@unique([taskId,studentId]), isGraded bool, actualHours, comment, submittedAt); Grade model (taskSubmissionId @unique, score Float, comment, gradedAt)
│   │   └── seed.ts                      ✓ Phase 10 — Demo seed script; idempotent (deletes by seed- prefix then re-inserts); 6 users, 3 projects, 20 tasks, 20 deps, 5 submissions, 3 grades; uses PrismaPg adapter; bcrypt 10 rounds; primary project has non-trivial DAG with CPM critical path T1→T2→T4→T6→T10
│   │
│   └── src/
│       ├── main.ts                      ✓ Phase 11 — NestJS bootstrap; global ValidationPipe; port from ConfigService; CORS origin from CORS_ORIGIN env (fallback: http://localhost:5173)
│       ├── app.module.ts                ✓ Phase 2 — Root module; registers APP_GUARD (JwtAuthGuard → RolesGuard, order matters) and APP_FILTER (HttpExceptionFilter) globally
│       │
│       ├── generated/
│       │   └── prisma/                  ✓ Phase 1 — Prisma 7 generated client (output of prisma generate); entry: client.ts
│       │
│       ├── common/
│       │   └── filters/
│       │       └── http-exception.filter.ts ✓ Phase 2 — @Catch(HttpException); unified error shape { statusCode, message, error, path, timestamp }; registered as APP_FILTER
│       │
│       ├── prisma/
│       │   ├── prisma.module.ts         ✓ Phase 1 — @Global() Prisma module (exported)
│       │   └── prisma.service.ts        ✓ Phase 1 — extends PrismaClient (Prisma 7); constructor creates PrismaPg adapter; onModuleInit/$connect; onModuleDestroy/$disconnect
│       │
│       ├── health/
│       │   └── health.controller.ts     ✓ Phase 2 — GET /api/v1/health → { status: "ok" }; @Public() added so global JwtAuthGuard skips it
│       │
│       ├── auth/
│       │   ├── auth.module.ts           ✓ Phase 2 — Imports UsersModule, JwtModule.registerAsync (JWT_SECRET, 24h), PassportModule; Providers: AuthService, JwtStrategy
│       │   ├── auth.controller.ts       ✓ Phase 2 — POST /auth/register (@Public, 201), POST /auth/login (@Public, 200)
│       │   ├── auth.service.ts          ✓ Phase 2 — register() bcrypt hash (10 rounds) + ConflictException on dup email; login() credential check + JWT sign; anti-enumeration: same error for wrong email/password
│       │   ├── strategies/
│       │   │   └── jwt.strategy.ts      ✓ Phase 2 — PassportStrategy(Strategy); secretOrKey via ConfigService.getOrThrow; validate() → { userId, role }
│       │   ├── guards/
│       │   │   ├── jwt-auth.guard.ts    ✓ Phase 2 — Extends AuthGuard('jwt'); skips if IS_PUBLIC_KEY; registered as APP_GUARD in AppModule
│       │   │   └── roles.guard.ts       ✓ Phase 2 — Checks ROLES_KEY metadata vs req.user.role; throws ForbiddenException (403) on mismatch
│       │   ├── decorators/
│       │   │   ├── public.decorator.ts  ✓ Phase 2 — @Public() sets IS_PUBLIC_KEY metadata; only /auth/register, /auth/login, /health use it
│       │   │   └── roles.decorator.ts   ✓ Phase 2 — @Roles(...roles: string[]) sets ROLES_KEY metadata
│       │   └── dto/
│       │       ├── register.dto.ts      ✓ Phase 2 — firstName/lastName (1-50), email, password (8-72), role RoleEnum; class-validator decorators; definite assignment (!)
│       │       └── login.dto.ts         ✓ Phase 2 — email (@IsEmail), password (@IsString @IsNotEmpty)
│       │
│       ├── users/
│       │   ├── users.module.ts          ✓ Phase 2 — Provides UsersService + UsersController; exports UsersService (used by AuthModule)
│       │   ├── users.controller.ts      ✓ Phase 2 — GET /users/me → SafeUser (strips passwordHash, createdAt, updatedAt); GET /users/me/grades (Phase 6)
│       │   └── users.service.ts         ✓ Phase 2 — findByEmail(), findById(), create(); all via PrismaService
│       │
│       ├── projects/
│       │   ├── projects.module.ts       ✓ Phase 3 — registers ProjectsController + ProjectsService; exports ProjectsService
│       │   ├── projects.controller.ts   ✓ Phase 3 — CRUD routes + /join + /members; @Roles('TEACHER')/@Roles('STUDENT') per endpoint; @ApiTags + @ApiBearerAuth
│       │   ├── projects.service.ts      ✓ Phase 3 — create, findAll (role-differentiated with isMember), findOne, update, remove, join (enforces max 1 active: 422/409), getMembers; private assertOwner (403); toProjectDto helper
│       │   └── dto/
│       │       ├── create-project.dto.ts ✓ Phase 3 — title (@IsString MaxLength 255), description (@IsOptional MaxLength 2000), startDate (@IsDateString), plannedEndDate (@IsDateString); @ApiProperty decorators
│       │       └── update-project.dto.ts ✓ Phase 3 — PartialType(CreateProjectDto) from @nestjs/swagger
│       │
│       ├── tasks/
│       │   ├── tasks.module.ts          ✓ Phase 6 — imports DependenciesModule only; registers TasksController + TasksService; exports TasksService (GradingModule import removed)
│       │   ├── tasks.controller.ts      ✓ Phase 4 — @Controller() no prefix; POST projects/:projectId/tasks (TEACHER 201); GET projects/:projectId/tasks (both); PATCH tasks/:id/status (STUDENT); PATCH tasks/:id (TEACHER); DELETE tasks/:id (TEACHER 204)
│       │   ├── tasks.service.ts         ✓ Phase 5 — injects DependenciesService; findAll() includes dependenciesTo with predecessor status → real blockedBy titles; updateStatus() triggers recalculateBlocking() on DONE; remove() triggers recalculateBlocking(); validateTransition() rejects BLOCKED tasks (422)
│       │   └── dto/
│       │       ├── create-task.dto.ts        ✓ Phase 4 — title (@IsString MaxLength 255), description (@IsOptional), weight (@IsNumber Min 0 Max 1), priority (@IsInt Min 1 Max 5), estimatedHours (@IsNumber Min 0.01)
│       │       ├── update-task.dto.ts        ✓ Phase 4 — PartialType(CreateTaskDto)
│       │       └── update-task-status.dto.ts ✓ Phase 4 — TaskStatusValues const (TODO|IN_PROGRESS|DONE|BLOCKED); TaskStatusType; @IsEnum(TaskStatusValues)
│       │
│       ├── dependencies/
│       │   ├── dependencies.module.ts   ✓ Phase 5 — registers DependenciesController + DependenciesService; exports DependenciesService (imported by TasksModule)
│       │   ├── dependencies.controller.ts ✓ Phase 5 — @Controller() no prefix; POST projects/:projectId/dependencies (TEACHER 201); GET projects/:projectId/dependencies (both); DELETE dependencies/:id (TEACHER 204)
│       │   ├── dependencies.service.ts  ✓ Phase 5 — addDependency(): ownership+task checks, duplicate check, DFS cycle detection (hasCycle), create, recalculate; removeDependency(): ownership check, delete, recalculate; findAllForProject(): membership/ownership check; recalculateBlocking(): 2-query project-wide pass, updates BLOCKED↔TODO in $transaction; hasCycle(): DFS from newToId checking reachability of newFromId
│       │   └── dto/
│       │       ├── create-dependency.dto.ts ✓ Phase 5 — fromTaskId, toTaskId (@IsUUID)
│       │       └── dependency.dto.ts         ✓ Phase 5 — DependencyDto interface: id, fromTaskId, fromTaskTitle, toTaskId, toTaskTitle
│       │
│       ├── analytics/
│       │   ├── analytics.module.ts      ✓ Phase 7 — wired with AnalyticsController + AnalyticsService; PrismaModule is global (no extra imports)
│       │   ├── analytics.controller.ts  ✓ Phase 7 — GET /projects/:id/analytics (no @Roles; both roles allowed; access enforced in service)
│       │   ├── analytics.service.ts     ✓ Phase 7 — getAnalytics(): 404/403 guards; calls computeCpm + computeProgressMetrics; maps to AnalyticsResponseDto
│       │   ├── analytics.service.spec.ts ✓ Phase 7 — Jest unit tests (5 cases): not-found, TEACHER/STUDENT forbidden, success path, no-DONE velocity
│       │   ├── cpm.helpers.ts           ✓ Phase 7 — pure TS: kahnTopologicalSort, forwardPass, backwardPass, computeCpm; exports CpmNode/CpmEdge/CpmInput/CpmResult
│       │   ├── cpm.helpers.spec.ts      ✓ Phase 7 — Jest unit tests (4 cases): single node, linear chain, diamond DAG, cycle detection
│       │   ├── progress.helpers.ts      ✓ Phase 7 — pure TS: computeProgress (uniform weight fallback), computeVelocity (default 1.0), computeForecast, detectOverdueTasks (overdue when now > plannedEndDate), computeProgressMetrics
│       │   ├── progress.helpers.spec.ts ✓ Phase 7 — Jest unit tests (11 cases): all-DONE, no-DONE, mixed, zero-weights, velocity ratios, overdue (past/future/DONE-exclusion), forecast scaling
│       │   └── dto/
│       │       └── analytics-response.dto.ts ✓ Phase 7 — TaskAnalyticsNodeDto (id/title/status/weight/priority/estimatedHours/actualHours/es/ef/ls/lf/float/isCritical/dependsOn) + AnalyticsResponseDto (@ApiProperty only; no class-validator)
│       │
│       └── grading/
│           ├── grading.module.ts        ✓ Phase 6 — wired with GradingController + GradingService; exports GradingService
│           ├── grading.controller.ts    ✓ Phase 6 — POST tasks/:id/submit (STUDENT 201); GET projects/:id/submissions (TEACHER); POST submissions/:id/grade (TEACHER 201); GET users/me/grades (STUDENT)
│           ├── grading.service.ts       ✓ Phase 6 — submitTask() (validates IN_PROGRESS; 409 on dup; $transaction create+actualHours write); getProjectSubmissions() (owner check; isGraded:false filter); gradeSubmission() (owner check; 409 if already graded; $transaction); getMyGrades(); P2002 catch → ConflictException
│           ├── grading.service.spec.ts  ✓ Phase 6 — Jest unit tests (15 cases): all 4 service methods; guards NotFoundException/ForbiddenException/UnprocessableEntityException/ConflictException + success paths
│           └── dto/
│               ├── submit-task.dto.ts   ✓ Phase 6 — actualHours (@IsNumber @Min 0.1 @Max 10000); comment (@IsOptional @MaxLength 1000)
│               └── task-submission.dto.ts ✓ Phase 6 — TaskSubmissionDto: id, taskId, taskTitle, studentId, studentName, actualHours, comment, submittedAt, isGraded
│               ├── create-grade.dto.ts  ✓ Phase 6 — score (@IsNumber @Min 0 @Max 100); comment (@IsOptional @MaxLength 1000)
│               └── grade.dto.ts         ✓ Phase 6 — GradeDto: id, taskSubmissionId, taskId, taskTitle, score, comment, gradedAt, teacherId
│
├── frontend/                            React SPA
│   ├── Dockerfile                       ✓ Phase 11 — Multi-stage: builder (npm ci, vite build → dist/); production nginx:alpine (serves dist/, nginx.conf proxies /api/ to backend)
│   ├── nginx.conf                       ✓ Phase 11 — nginx server block: location /api/ proxied to http://backend:3000; location / uses try_files for SPA routing
│   ├── index.html                       ✓ Phase 1 — HTML entry point; lang="uk"; mounts <div id="root">
│   ├── package.json                     ✓ Phase 1 — frontend dependencies (see SRS §3.1); @xyflow/react used for React Flow 12.x
│   ├── tsconfig.json                    ✓ Phase 1 — TypeScript config; paths: @/* → src/*; Bundler moduleResolution
│   ├── tsconfig.node.json               ✓ Phase 1 — Companion config for vite.config.ts; composite: true
│   ├── vite.config.ts                   ✓ Phase 1 — Vite config; @tailwindcss/vite plugin; alias @→./src; proxy /api → backend:3000
│   │
│   └── src/
│       ├── main.tsx                     ✓ Phase 1 — Mounts App inside QueryClientProvider; imports Inter 400/500/600/700
│       ├── App.tsx                      ✓ Phase 6 — BrowserRouter; inner AppRoutes component keys ErrorBoundary by location.pathname (resets on navigation); routes: /login, /register, /projects, /projects/new (Teacher only), /projects/:id, /projects/:id/tasks, /grades (Student), /projects/:id/submissions (Teacher; requiredRole guard); ProtectedRoute with optional requiredRole
│       │
│       ├── api/
│       │   ├── axios.ts                 ✓ Phase 1 — Axios instance (baseURL=/api/v1); request interceptor injects Authorization: Bearer <token>; 401 response interceptor calls logout()
│       │   ├── auth.api.ts              ✓ Phase 2 — registerApi(), loginApi(), getMeApi(); types imported from @students-projects/shared
│       │   ├── projects.api.ts          ✓ Phase 3 — getProjectsApi(), getProjectApi(id), createProjectApi(data), updateProjectApi(id,data), deleteProjectApi(id), joinProjectApi(id), getMembersApi(id); exports ProjectDto, ProjectListItemDto, MemberDto, JoinResponse interfaces
│       │   ├── tasks.api.ts             ✓ Phase 4 — getTasksApi(projectId), createTaskApi(projectId, data), updateTaskApi(id, data), deleteTaskApi(id), updateTaskStatusApi(id, data); exports TaskDto interface
│       │   ├── dependencies.api.ts      ✓ Phase 5 — getDependenciesApi(projectId), createDependencyApi(projectId, data), deleteDependencyApi(id); exports DependencyDto interface
│       │   ├── grading.api.ts           ✓ Phase 6 — submitTaskApi(taskId, data), getProjectSubmissionsApi(projectId), gradeSubmissionApi(submissionId, data), getMyGradesApi()
│       │   └── analytics.api.ts         ✓ Phase 8 — getAnalyticsApi(projectId): GET /projects/:id/analytics → AnalyticsDto
│       │
│       ├── store/
│       │   ├── authStore.ts             ✓ Phase 2 — Zustand 5.x + persist middleware (key: "auth"); token, user (id/firstName/lastName/role), setAuth, logout; register() and login() actions call API then getMeApi() to populate user
│       │   ├── projectStore.ts          ✓ Phase 3 — Zustand store (no persist); activeProjectId + setActiveProjectId; mutation actions: createProject(), updateProject(), deleteProject(), joinProject() — wrap projects.api.ts calls
│       │   ├── taskStore.ts             ✓ Phase 4 — Zustand store (no persist, stateless); thin dispatch layer: createTask(), updateTask(), deleteTask(), updateTaskStatus() — wrap tasks.api.ts calls
│       │   ├── dependencyStore.ts       ✓ Phase 5 — Zustand store (no persist, stateless); createDependency(projectId, data), deleteDependency(id) — wrap dependencies.api.ts calls
│       │   ├── gradingStore.ts          ✓ Phase 6 — Zustand store (no persist); submitTask(), gradeSubmission() for mutations; getProjectSubmissions(), getMyGrades() for TanStack Query read delegates
│       │   └── analyticsStore.ts        ✓ Phase 8 — Zustand store (no persist, stateless); fetchAnalytics(projectId) — thin wrapper over getAnalyticsApi
│       │
│       ├── types/
│       │   ├── grading.ts               ✓ Phase 6 — TaskSubmissionDto + GradeDto interfaces (mirror backend response shapes)
│       │   └── analytics.ts             ✓ Phase 8 — TaskStatus, AnalyticsNodeDto (id/title/status/weight/priority/estimatedHours/actualHours/es/ef/ls/lf/float/isCritical/dependsOn), AnalyticsDto
│       ├── utils/
│       │   └── dag-layout.ts            ✓ Phase 8 — computeDagLayout(nodes): pure TS BFS Sugiyama layer assignment; builds successor map → BFS assigns layers → groups by layer sorted by priority desc → emits {id,x,y}[] at 220px/110px spacing
│       ├── router/
│       │   └── index.tsx                ✓ Phase 1 — ProtectedRoute component: reads authStore.token; redirects to /login if absent; optional requiredRole prop
│       │
│       ├── components/
│       │   ├── common/
│       │   │   └── ErrorBoundary.tsx    ✓ Phase 9 — React class component; keyed by location.pathname in AppRoutes so error state resets on every navigation; fallback: “Щось пішло не так” + “Перезавантажити” button (window.location.reload())
│       │   ├── layout/
│       │   │   └── Header.tsx           ✓ Phase 6 — Fixed top nav bar (bg #111827); brand name left; nav links: “Мої оцінки” for STUDENT (/grades); logout button right
│       │   ├── projects/
│       │   │   ├── ProjectCard.tsx      ✓ Phase 3 — Card: title, description, dates; STUDENT: "Приєднатися" button (disabled/green badge if isMember); TEACHER: edit icon → detail page, delete button (confirm + mutation)
│       │   │   ├── ProjectForm.tsx      ✓ Phase 3 — Reusable RHF + Zod create/edit form; date inputs convert YYYY-MM-DD → ISO string; props: defaultValues, onSubmit, isSubmitting, submitLabel
│       │   │   └── MembersTable.tsx     ✓ Phase 3 — Table of project members (firstName, lastName, email, joinedAt); alternating row shading; empty state
│       │   ├── tasks/
│       │   │   ├── TaskCard.tsx         ✓ Phase 9 — Task card with StatusBadge; toast on delete/status success and error; removed inline status/delete error blocks
│       │   │   ├── TaskModal.tsx        ✓ Phase 9 — Create/edit modal; adds useQuery for project tasks (cache hit); watch('weight') for live sum; WeightHint below weight input; toast on success/error
│       │   │   ├── WeightHint.tsx       ✓ Phase 9 — Presentational hint: "Зайнято: X.XX / 1.00 — залишилось: Y.YY"; color: neutral(≥0.1), amber(<0.1), red(<0)
│       │   │   ├── StatusBadge.tsx      ✓ Phase 4 — Pill badge per status: TODO(#6B7280 "Очікує"), IN_PROGRESS(#3B82F6 "В процесі"), DONE(#22C55E "Виконано"), BLOCKED(#EF4444 "Заблоковано")
│       │   │   ├── BlockedTooltip.tsx   ✓ Phase 5 — Wraps StatusBadge with CSS group hover tooltip; lists all blockedBy task names in red; tooltip appears above badge; z-50 overlay
│       │   │   └── DependencyPanel.tsx  ✓ Phase 9 — Teacher-only dependency panel; toasts on add/delete success and error; replaced silent delete catch and inline submitError with toasts
│           ├── grading/
│           │   ├── SubmitTaskModal.tsx  ✓ Phase 6 — Student modal: actualHours (min 0.1) + comment; useMutation via gradingStore.submitTask(); invalidates project tasks on success
│           │   └── GradeModal.tsx       ✓ Phase 6 — Teacher modal: score (0–100) + comment; useMutation via gradingStore.gradeSubmission(); invalidates submissions on success
│       │   └── analytics/
│       │       ├── DagGraph.tsx         ✓ Phase 8 — @xyflow/react canvas; nodeTypes={dagNode:DagNode} (stable ref outside component); all useMemo hooks before early-return guard (rules of hooks compliance); critical edges amber (#F59E0B 2px), others gray; fitView + Background + Controls
│       │       ├── DagNode.tsx          ✓ Phase 8 — Custom React Flow node (180px wide); border color by status/isCritical; hover raises zIndex to 9999 so tooltip renders above all other nodes; group-hover tooltip with 7 fields (Назва/Статус/Вага/Пріоритет/ES/EF/Float); Handle Left=target, Right=source
│       │       ├── ProgressSection.tsx  ✓ Phase 8 — Progress bar (green fill, inline width%) + Recharts BarChart layout="vertical" with 4 status bars (Cell per entry for color)
│       │       ├── CriticalPathTable.tsx ✓ Phase 8 — Table sorted by criticalPath order; columns: №/Назва/ES/EF/LS/LF/Float (toFixed 1); amber task title; footer: total duration
│       │       └── ForecastSection.tsx  ✓ Phase 8 — 2×2 grid: velocity/plannedDate/forecastedDate/deviation (red=late, green=early); overdue warning box in red when overdueTaskIds.length > 0
│       │
│       └── pages/
│           ├── auth/
│           │   ├── LoginPage.tsx        ✓ Phase 9 — Single centered card; email + password; inline Zod errors; all Tailwind utilities replaced with explicit Design System hex tokens
│           │   └── RegisterPage.tsx     ✓ Phase 9 — Single centered card; firstName, lastName, email, password; Student/Teacher toggle button group; all Tailwind utilities replaced with explicit Design System hex tokens
│           ├── projects/
│           │   ├── ProjectsPage.tsx     ✓ Phase 3 — TEACHER: grid of own projects + "Створити проєкт" button; STUDENT: grid of all projects with isMember indicator; loading skeleton; empty state
│           │   ├── ProjectNewPage.tsx   ✓ Phase 3 — Teacher-only; ProjectForm wrapped in useMutation; on success invalidates ['projects'] + navigate to /projects
│           │   └── ProjectDetailPage.tsx ✓ Phase 8 — TEACHER: project info, edit form, delete, MembersTable, "Керувати завданнями" + "Аналітика" links; STUDENT: project info + "Перейти до завдань" + "Аналітика" links
│           ├── tasks/
│           │   ├── TasksPage.tsx        ✓ Phase 6 — /projects/:id/tasks; breadcrumb + header; loading skeletons; empty state; grid of TaskCards; DependencyPanel for TEACHER; TaskModal for create/edit; SubmitTaskModal for student submission; “Здані роботи” link for TEACHER
│           │   └── SubmissionsPage.tsx  ✓ Phase 6 — /projects/:id/submissions (TEACHER); table: Студент, Завдання, Год., Коментар, Дата, Дія; “Оцінити” button opens GradeModal; empty state; back link to project
│           ├── analytics/
│           │   └── AnalyticsPage.tsx    ✓ Phase 8 — /projects/:id/analytics (both roles); breadcrumb; TanStack Query staleTime=30s; 3-skeleton loading; error + empty guard; 4 SectionCards: DagGraph + ProgressSection + CriticalPathTable + ForecastSection
│           └── grades/
│               └── GradesPage.tsx       ✓ Phase 6 — /grades (STUDENT); table: Завдання, Оцінка (X.X/100), Коментар, Дата; alternating row shading; empty state
│
└── shared/                              Shared Zod validation schemas
    ├── package.json                     ✓ Phase 1 — name: @students-projects/shared; main: ./src/index.ts; only dep: zod
    ├── tsconfig.json                    ✓ Phase 1 — strict, noEmit, ESNext, Bundler resolution
    └── src/
        ├── index.ts                     ✓ Phase 5 — exports auth schemas (Ph2) + project schemas (Ph3) + task schemas (Ph4) + createDependencySchema, CreateDependencyInput (Ph5)
        └── schemas/
            ├── auth.schema.ts           ✓ Phase 2 — registerSchema (firstName/lastName 1-50, email, password 8-72, role enum), loginSchema; RegisterInput/LoginInput types exported
            ├── project.schema.ts        ✓ Phase 3 — projectBaseSchema (title, description?, startDate/plannedEndDate as .datetime()); createProjectSchema adds .refine(plannedEndDate > startDate); updateProjectSchema = base.partial(); CreateProjectInput/UpdateProjectInput types exported
            ├── task.schema.ts           ✓ Phase 4 — createTaskSchema (title 1-255, description?, weight 0-1, priority int 1-5, estimatedHours positive), updateTaskSchema (.partial()), updateTaskStatusSchema (status enum TODO|IN_PROGRESS|DONE|BLOCKED); CreateTaskInput/UpdateTaskInput/UpdateTaskStatusInput/TaskStatus exported
            ├── dependency.schema.ts     ✓ Phase 5 — createDependencySchema: fromTaskId/toTaskId (@uuid), .refine(fromTaskId ≠ toTaskId); CreateDependencyInput type exported
            └── grade.schema.ts          [ Phase 6 ] — submitTaskSchema (actualHours, comment, link), gradeSchema (score 0–100, comment)
```

---

## File Descriptions

### Root

| File | Responsibility |
|---|---|
| `package.json` | npm workspaces root. Defines `"workspaces": ["backend", "frontend", "shared"]`. No runtime code. Top-level scripts: `dev`, `build`. |

---

### `backend/` — NestJS REST API

#### Entry & Infrastructure

| File | Responsibility |
|---|---|
| `backend/src/main.ts` | Application bootstrap. Creates NestJS app, registers global `ValidationPipe` (whitelist: true, forbidNonWhitelisted: true), sets global prefix `/api/v1`, reads CORS origin from `CORS_ORIGIN` env (fallback `http://localhost:5173`), reads port from ConfigService, listens. |
| `backend/src/app.module.ts` | Root module. Imports `ConfigModule` (global, `.env`), `PrismaModule` (global), and all domain modules: `AuthModule`, `UsersModule`, `ProjectsModule`, `TasksModule`, `DependenciesModule`, `AnalyticsModule`, `GradingModule`. Registers `JwtAuthGuard` + `RolesGuard` as `APP_GUARD` (order matters) and `HttpExceptionFilter` as `APP_FILTER`. |
| `backend/prisma/schema.prisma` | Prisma schema. All DB models: `User` (Ph2), `Project` + `ProjectMembership` (Ph3), `Task` (Ph4), `TaskDependency` (Ph5), `TaskSubmission` + `Grade` (Ph6). All PKs are UUID (`@default(uuid())`). Unique composite indexes per SRS §8.2. All FK relations use `onDelete: Cascade` where appropriate. |
| `backend/src/prisma/prisma.service.ts` | Extends `PrismaClient`. Implements `OnModuleInit` (`$connect`) and `OnModuleDestroy` (`$disconnect`). Exported via global `PrismaModule` — injected by all services. |

#### `auth/` Module

| File | Responsibility |
|---|---|
| `auth.module.ts` | Registers `JwtModule` (secret from ConfigService, expiry 24h), `PassportModule`. Imports `UsersModule`. Exports `AuthService`. |
| `auth.controller.ts` | Two public routes decorated with `@Public()`: `POST /auth/register` → `AuthService.register()`; `POST /auth/login` → `AuthService.login()`. |
| `auth.service.ts` | `register()`: verifies email uniqueness, bcrypt-hashes password (cost factor 10), creates `User`. `login()`: finds user by email, `bcrypt.compare()`, signs JWT with `{ userId, role }` payload. |
| `strategies/jwt.strategy.ts` | `PassportStrategy(Strategy)`. Reads Bearer token from Authorization header. `validate()` returns `{ userId, role }` → attached to `req.user`. |
| `guards/jwt-auth.guard.ts` | Extends `AuthGuard('jwt')`. Reads `IS_PUBLIC_KEY` metadata; if set, skips JWT validation. Registered globally via `APP_GUARD`. |
| `guards/roles.guard.ts` | Reads `ROLES_KEY` metadata. If no roles required, passes through. Compares `req.user.role` against required roles; returns HTTP 403 on mismatch. |
| `decorators/roles.decorator.ts` | `@Roles(...roles: string[])` — sets `ROLES_KEY` metadata. Applied to controller methods to restrict by role. |
| `dto/register.dto.ts` | `firstName` (@IsString), `lastName` (@IsString), `email` (@IsEmail), `password` (@MinLength(8)), `role` (@IsEnum(['STUDENT','TEACHER'])). |
| `dto/login.dto.ts` | `email` (@IsEmail), `password` (@IsString @IsNotEmpty). |

#### `users/` Module

| File | Responsibility |
|---|---|
| `users.module.ts` | Exports `UsersService` for use by `AuthModule`. |
| `users.controller.ts` | `GET /users/me` — returns current user profile. `GET /users/me/grades` (Phase 6) — proxies to `GradingService.getStudentGrades()`. |
| `users.service.ts` | `findByEmail(email)`, `findById(id)`, `create(dto)`. All queries via `PrismaService`. |

#### `projects/` Module

| File | Responsibility |
|---|---|
| `projects.module.ts` | Domain module for project CRUD and membership management. |
| `projects.controller.ts` | `GET /projects` (student), `POST /projects` (teacher), `GET /projects/:id` (both), `PATCH /projects/:id` (teacher/owner), `DELETE /projects/:id` (teacher/owner), `POST /projects/:id/join` (student), `GET /projects/:id/members` (teacher). |
| `projects.service.ts` | `create()`, `findAll()` (available projects), `findOne()`, `update()` (owner check → 403), `remove()` (owner check → 403; cascade handled by DB), `join()` (checks max 1 active membership → 422), `getMembers()`. |
| `dto/create-project.dto.ts` | `title` (@IsString), `description` (@IsOptional), `startDate` (@IsDateString), `plannedEndDate` (@IsDateString). |
| `dto/update-project.dto.ts` | `PartialType(CreateProjectDto)` — all fields optional. |

#### `tasks/` Module

| File | Responsibility |
|---|---|
| `tasks.module.ts` | Domain module for task CRUD, status transitions, and dependency management. |
| `tasks.controller.ts` | Task CRUD: `GET /projects/:id/tasks`, `POST /projects/:id/tasks`, `PATCH /tasks/:id`, `DELETE /tasks/:id`. Status transition: `PATCH /tasks/:id/status`. Submission: `POST /tasks/:id/submit` (Phase 6). Dependencies: `POST /projects/:id/dependencies`, `DELETE /dependencies/:id` (Phase 5). |
| `tasks.service.ts` | Task CRUD with project ownership checks. `validateStatusTransition()`: enforces TODO→IN_PROGRESS→DONE only; BLOCKED tasks are immovable. `recalculateBlocking(projectId)`: marks tasks BLOCKED if any predecessor is not DONE; called after every status→DONE change (Phase 5). `addDependency()`: DFS cycle detection before persisting; rejects with HTTP 422 on cycle (Phase 5). |
| `dto/create-task.dto.ts` | `title` (@IsString @MaxLength(255)), `description` (@IsOptional), `weight` (@IsNumber @Min(0) @Max(1)), `priority` (@IsInt @Min(1) @Max(5)), `estimatedHours` (@IsNumber @Min(0.01)). |
| `dto/update-task.dto.ts` | `PartialType(CreateTaskDto)`. |
| `dto/update-task-status.dto.ts` | `status` (@IsEnum — values: TODO, IN_PROGRESS, DONE). |
| `dto/create-dependency.dto.ts` | `fromTaskId` (@IsUUID), `toTaskId` (@IsUUID). Both must belong to the same project. |

#### `analytics/` Module

| File | Responsibility |
|---|---|
| `analytics.module.ts` | ✓ Phase 7 — declares `AnalyticsController`, provides `AnalyticsService`. PrismaModule is `@Global()` so no extra imports needed. |
| `analytics.controller.ts` | ✓ Phase 7 — `GET /projects/:id/analytics` — accessible by both roles (no `@Roles()`). Delegates entirely to `AnalyticsService`. |
| `analytics.service.ts` | ✓ Phase 7 — `getAnalytics(projectId, callerId, callerRole)`: 404 if project missing; 403 if TEACHER≠owner or STUDENT has no membership; 422 if cycle in graph. Calls `computeCpm` + `computeProgressMetrics`, maps to `AnalyticsResponseDto`. |
| `cpm.helpers.ts` | ✓ Phase 7 — pure TypeScript CPM engine (no external graph library). `kahnTopologicalSort()`: Kahn's algorithm; detects cycles. `forwardPass()`: ES/EF per vertex. `backwardPass()`: LS/LF per vertex. `computeCpm()`: orchestrates sort+passes, computes Float=LS−ES, extracts critical path (Float=0), returns `CpmResult`. |
| `progress.helpers.ts` | ✓ Phase 7 — pure TypeScript metrics. `computeProgress()`: `Σw[DONE] + 0.5·Σw[IN_PROGRESS]`; uniform weight fallback. `computeVelocity()`: `Σactual/Σestimated` for DONE; default 1.0. `computeForecast()`: `now + maxEF[non-DONE]/velocity`. `detectOverdueTasks()`: all non-DONE tasks when `now > plannedEndDate`, empty otherwise. `computeProgressMetrics()`: orchestrates all four. |
| `dto/analytics-response.dto.ts` | ✓ Phase 7 — `TaskAnalyticsNodeDto` (id, title, status, weight, priority, estimatedHours, actualHours, es, ef, ls, lf, float, isCritical, dependsOn) + `AnalyticsResponseDto` (nodes, criticalPath, criticalPathDurationHours, progress, velocity, forecastedEndDate, plannedEndDate, deviationHours, overdueTaskIds). `@ApiProperty` only — no class-validator (response DTO). |
| `cpm.helpers.spec.ts` | ✓ Phase 7 — 4 unit tests: single node, linear chain A→B→C, diamond DAG, cycle detection. |
| `progress.helpers.spec.ts` | ✓ Phase 7 — 11 unit tests: all-DONE, no-DONE, mixed statuses, zero-weights, velocity ratios, overdue detection (past/future/DONE-exclusion), forecast scaling. |
| `analytics.service.spec.ts` | ✓ Phase 7 — 5 unit tests with mocked PrismaService: not-found, TEACHER forbidden, STUDENT forbidden, success path, no-DONE velocity=1.0. |

#### `grading/` Module

| File | Responsibility |
|---|---|
| `grading.module.ts` | Domain module for submission queue and grading. |
| `grading.controller.ts` | `GET /projects/:id/submissions` (teacher), `POST /submissions/:id/grade` (teacher). |
| `grading.service.ts` | `submitTask(taskId, studentId, dto)`: creates `TaskSubmission`; validates task is IN_PROGRESS (→ 422 otherwise). `listSubmissions(projectId)`: pending queue ordered by submittedAt. `assignGrade(submissionId, teacherId, dto)`: creates `Grade` record. `getStudentGrades(studentId)`: all grades for a student. |
| `dto/submit-task.dto.ts` | `actualHours` (@IsNumber @Min(0.01)), `comment` (@IsOptional @IsString), `resultLink` (@IsOptional @IsUrl). |
| `dto/grade.dto.ts` | `score` (@IsNumber @Min(0) @Max(100)), `comment` (@IsOptional @IsString). |

---

### `frontend/` — React SPA

#### Entry & Infrastructure

| File | Responsibility |
|---|---|
| `frontend/src/main.tsx` | Mounts `<App />` into `#root`. Wraps in `<QueryClientProvider client={queryClient}>`. Imports `@fontsource/inter` explicitly — do not rely on system font fallback (SRS §4.3). |
| `frontend/src/App.tsx` | `<BrowserRouter>` with all route definitions. Inner `AppRoutes` component keys `<ErrorBoundary>` by `location.pathname` so error state resets on every route change. Public: `/login`, `/register`. Protected (via `<ProtectedRoute>`): `/projects`, `/projects/:id`, `/projects/:id/tasks`, `/projects/:id/analytics`, `/projects/:id/submissions` (teacher only), `/grades` (student only). |
| `frontend/vite.config.ts` | Vite config: React plugin, TypeScript path aliases, dev proxy `/api` → `http://localhost:3000`. |
| `frontend/src/api/axios.ts` | Single Axios instance with `baseURL=/api/v1`. Request interceptor: reads token from `authStore`, injects `Authorization: Bearer <token>`. Response interceptor: on 401 → `authStore.logout()` + redirect to `/login`. |
| `frontend/src/store/authStore.ts` | Zustand store with `persist` middleware (localStorage key: `auth`). State: `token: string | null`, `user: { id, firstName, lastName, role } | null`. Actions: `setAuth(token, user)`, `logout()`. |
| `frontend/src/router/index.tsx` | Defines `<ProtectedRoute>` component. Reads `authStore.token`; redirects to `/login` if absent. Accepts optional `requiredRole: 'STUDENT' | 'TEACHER'` prop for role-restricted routes. |

#### `components/layout/`

| File | Responsibility |
|---|---|
| `Header.tsx` | Fixed top navigation bar (`bg-[#111827]`, white text). Logo/brand name left. Role-appropriate nav links right. Logout button → `authStore.logout()` + redirect to `/login`. **No footer anywhere in the app** (SRS §4.4). |

#### `components/auth/`

| File | Responsibility |
|---|---|
| `ProtectedRoute.tsx` | Wraps `<Outlet />`. Redirects unauthenticated users to `/login`. If `requiredRole` is set and doesn't match, redirects to appropriate fallback page. |

#### `components/projects/`

| File | Responsibility |
|---|---|
| `ProjectCard.tsx` | Card showing title, description, start/end dates. Student: "Join" button (grayed/hidden if already a member). Teacher: edit icon → inline edit form, delete icon → confirm + `deleteProject()`. |

#### `components/tasks/`

| File | Responsibility |
|---|---|
| `TaskCard.tsx` | Displays task title, description, `<StatusBadge>`. Student: "Start" (TODO→IN_PROGRESS), "Submit for Review" (IN_PROGRESS → modal with actualHours). Teacher: edit + delete icons. BLOCKED state: red border, hover tooltip listing all unfinished prerequisite names (FR-DEP-04). |
| `TaskModal.tsx` | Controlled modal for create/edit task. React Hook Form with Zod resolver (`createTaskSchema` from shared). Fields: title, description, weight (hint: current project sum), priority (1–5), estimatedHours. Inline error messages beneath each field (red `#EF4444`). |
| `StatusBadge.tsx` | Pill-shaped badge. Colors per SRS §4.5: TODO `#6B7280`, IN_PROGRESS `#3B82F6`, DONE `#22C55E`, BLOCKED `#EF4444`. |

#### `components/analytics/`

| File | Responsibility |
|---|---|
| `DagGraph.tsx` | React Flow graph with custom node renderer. Nodes: color fill matches task status colors. Critical path nodes/edges: amber stroke/fill (`#F59E0B`). Hover tooltip per node: task name, status, weight, priority, ES, EF, Float (FR-ANAL-01). Layout: dagre auto-layout or manual horizontal positioning. |
| `CriticalPathTable.tsx` | Table of critical path tasks in topological order. Columns: Task name, ES, EF, LS, LF, Float (hours). Footer row shows total critical path duration. |
| `ForecastSection.tsx` | Displays: velocity coefficient (e.g., ×0.85), forecasted completion date (formatted), deviation from planned end date (e.g., +3 days / −1 day), warning list of overdue tasks with their names. |

#### `pages/`

| File | Responsibility |
|---|---|
| `pages/auth/LoginPage.tsx` | Single centered card on white background, no sidebar. Email + password fields with React Hook Form + Zod. Inline validation errors below fields. On success: calls `authStore.login()`, then role-based redirect: teacher → `/projects`; student → calls `getProjectsApi()` to find active membership, navigates to `/projects/:id` if found, else `/projects`. |
| `pages/auth/RegisterPage.tsx` | Single centered card. Fields: firstName, lastName, email, password. Student/Teacher **toggle button group**: two adjacent buttons, active = black bg/white text, inactive = white bg/black text + gray border (SRS §4.6). Never use a dropdown for role selection. |
| `pages/projects/ProjectsPage.tsx` | Student: list of available projects as `<ProjectCard>` grid. Teacher: list of own projects + "Create project" button → `<ProjectModal>`. TanStack Query for data fetching with automatic refetch. |
| `pages/projects/ProjectDetailPage.tsx` | Teacher: project metadata + edit form + delete button + enrolled members table. Student: project metadata + "Go to tasks" button. |
| `pages/tasks/TasksPage.tsx` | Main task management page for a project. Lists all tasks as `<TaskCard>`. Teacher sidebar/panel: "Create task" button + dependency management (select two tasks → add edge; list existing edges with delete button) (Phase 5). Student: status transition and submit actions on each card. |
| `pages/tasks/SubmissionsPage.tsx` | Teacher-only. Table: student name, task name, submitted at, optional comment/link. Each row has a "Grade" button → inline grading modal (score 0–100 + optional comment). After grading, row disappears from queue. |
| `pages/analytics/AnalyticsPage.tsx` | Sidebar navigation (or tab bar) with three sections: (1) **Візуалізація** — `<DagGraph>` + Recharts `<BarChart>` of task counts by status; (2) **Критичний шлях** — `<CriticalPathTable>`; (3) **Прогноз** — `<ForecastSection>`. Data fetched once via `getAnalytics()` (TanStack Query), shared across all sections. |
| `pages/grades/GradesPage.tsx` | Student-only. Table showing all received grades: task name, score, teacher comment, graded date. Alternating row shading (`#F9FAFB`). Graceful empty state when no grades exist. |

---

### `shared/` — Shared Zod Schemas

| File | Responsibility |
|---|---|
| `shared/src/schemas/auth.schema.ts` | `registerSchema` and `loginSchema` Zod objects. Frontend: used as React Hook Form resolvers. Backend: DTOs mirror these constraints with `class-validator`. Single source of truth for auth field validation. |
| `shared/src/schemas/project.schema.ts` | `createProjectSchema` (title required, dates as ISO strings; refines: plannedEndDate > startDate AND plannedEndDate >= today), `updateProjectSchema` (`.partial()`). |
| `shared/src/schemas/task.schema.ts` | `createTaskSchema` (weight 0–1, priority 1–5, estimatedHours > 0), `updateTaskSchema` (`.partial()`), `updateTaskStatusSchema` (status enum), `createDependencySchema` (fromTaskId, toTaskId as UUIDs — Phase 5). |
| `shared/src/schemas/grade.schema.ts` | `submitTaskSchema` (actualHours > 0, optional comment string, optional resultLink URL), `gradeSchema` (score 0–100, optional comment). |

---

## Key Design Decisions

- **All DAG algorithms are implemented natively in TypeScript** in `analytics.service.ts` — no external graph library. This is deliberate: Kahn's topological sort, CPM forward/backward pass, critical path extraction, and completion forecast are the academic contribution of the thesis and must be transparent and well-documented (SRS §3.4).
- **Shared Zod schemas** in `shared/src/schemas/` are the single source of validation truth. Frontend forms use them as React Hook Form resolvers; backend DTOs mirror constraints with `class-validator`. Keeps frontend and backend validation in sync.
- **TanStack Query** manages all server state. Mutations invalidate relevant query keys to trigger automatic refetch — critical when a task status change triggers dependency recalculation across the whole project graph.
- **Global `JwtAuthGuard`** is registered as `APP_GUARD` in `AppModule`. Routes opt out via `@Public()` decorator — only `/auth/register` and `/auth/login`. No per-controller guard boilerplate.
- **`RolesGuard`** is applied per-endpoint via `@Roles('TEACHER')` / `@Roles('STUDENT')`. Returns HTTP 403 (not 401) when the authenticated user's role doesn't match.
- **Blocking recalculation** is server-side only. `tasks.service.ts` calls `recalculateBlocking()` after every status change to DONE. The `GET /projects/:id/tasks` response always includes current `blockedBy: string[]` — the frontend never computes blocking state itself.
- **Task weights must sum to 1.0** per project. Validated server-side on every create/update. The create/edit task modal shows the current project weight sum as a hint to the teacher.
- **No footer** anywhere in the application (SRS §4.4). The `Header` component is the only persistent layout element.
- **Ukrainian UI** — all visible text strings in the frontend must be in Ukrainian. No English labels, buttons, or messages exposed to users (SRS §1.2, Phase 9).

---

## Reference Documents

| Document | Purpose |
|---|---|
| `docs/SRS.md` | Full specification: tech stack (§3), design system (§4), all functional requirements (§5), non-functional requirements (§6), mathematical model with CPM formulas (§7), DB schema (§8), API endpoint overview (§9) |
| `docs/ROADMAP.md` | 9-phase development plan with per-phase task checklists and acceptance criteria |
| `docs/index.md` | This file. Navigation map for Claude Code agents. Updated after each ROADMAP phase completes. |
