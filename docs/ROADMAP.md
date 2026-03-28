# ROADMAP — Student Project Management Platform

> Each phase is self-contained and independently verifiable.  
> Phases follow the natural dependency order of the domain modules.  
> **Phases 5 and 6 can be developed in parallel** once Phase 4 is complete.

---

## Phase 1 — Infrastructure & Project Setup

**Goal:** Monorepo skeleton, database connection, and dev environment running.

### Backend
- [x] Initialize NestJS project with modular structure (`auth`, `users`, `projects`, `tasks`, `analytics`, `grading`)
- [x] Configure PostgreSQL + Prisma (`schema.prisma`, initial empty migration)
- [x] Set up `.env` and config module (`@nestjs/config`)
- [x] Register global `ValidationPipe` (class-validator + class-transformer)
- [x] Add health-check endpoint `GET /api/v1/health → 200 OK`

### Frontend
- [x] Initialize Vite + React 19 + TypeScript project
- [x] Install all dependencies from SRS §3.1 (Tailwind CSS v4, React Router, TanStack Query, Zustand, React Hook Form, Zod, Axios, React Flow, Recharts)
- [x] Connect Inter font via `@fontsource/inter`
- [x] Set up Axios client with base URL and JWT interceptor placeholder
- [x] Set up `QueryClient` + `QueryClientProvider`
- [x] Create basic layout shell with dark header (`#111827`)

### Shared
- [x] Create `shared/` directory; confirm it is importable from both apps

### ✅ Acceptance Criteria
- `npm run dev` starts the frontend without errors
- `npm run start:dev` starts the backend without errors
- `GET /api/v1/health` returns `{ "status": "ok" }`
- `prisma db push` completes without errors

---

## Phase 2 — Authentication & Authorization

**Goal:** Registration, login, JWT issuance, route protection, and role-based guards.

### Backend
- [x] Add `User` model to Prisma schema (`id`, `firstName`, `lastName`, `email`, `passwordHash`, `role`)
- [x] `POST /api/v1/auth/register` — bcrypt hashing, unique email validation
- [x] `POST /api/v1/auth/login` — credential check, JWT issuance (encodes `userId` + `role`)
- [x] Configure Passport.js + `passport-jwt` strategy
- [x] Implement `JwtAuthGuard` (applied globally) and `RolesGuard` with `@Roles()` decorator
- [x] `GET /api/v1/users/me` — returns current user profile

### Frontend
- [x] `/register` page: form with first name, last name, email, password, and Student/Teacher toggle button group
- [x] `/login` page: email + password form
- [x] Zustand auth store (`token`, `user`, `setAuth`, `logout`)
- [x] Zod validation schemas for both forms
- [x] JWT persistence in `localStorage`; Axios interceptor injects `Authorization: Bearer`
- [x] `ProtectedRoute` component — redirects to `/login` if unauthenticated
- [x] Header with logout button

### ✅ Acceptance Criteria
- Registering a Student and a Teacher both succeed
- Duplicate email returns a descriptive error message
- Login returns a valid JWT; subsequent requests with the token pass; without it → 401
- A Student hitting a Teacher-only endpoint returns 403
- `GET /api/v1/users/me` returns correct user data
- Forms show inline validation errors beneath each field

---

## Phase 3 — Project Management

**Goal:** Teachers manage projects; students discover and join them.

### Backend
- [x] Add `Project` and `ProjectMembership` models to Prisma schema
- [x] `POST /api/v1/projects` — Teacher: create project
- [x] `GET /api/v1/projects` — Student: list available projects
- [x] `GET /api/v1/projects/:id` — Both: project details
- [x] `PATCH /api/v1/projects/:id` — Teacher (owner only): update project
- [x] `DELETE /api/v1/projects/:id` — Teacher (owner only): delete with cascade
- [x] `POST /api/v1/projects/:id/join` — Student: join (max 1 active project enforced)
- [x] `GET /api/v1/projects/:id/members` — Teacher: list enrolled students

### Frontend
- [x] `/projects` page: project list for students with "already joined" indicator
- [x] `/projects/new` page (Teacher): project creation form
- [x] `/projects/:id` page (Teacher): details + edit/delete buttons + members list
- [x] "Join" button on project card/page for students
- [x] Post-login redirect: Teacher → `/projects`, Student → active project or `/projects`

### ✅ Acceptance Criteria
- Teacher can create, edit, and delete a project
- Deleting a project cascades to all related records
- Student can join one project; attempting to join a second returns an error
- Teacher sees the list of enrolled students

---

## Phase 4 — Task Management (Without Dependencies)

**Goal:** Full task CRUD for teachers; task list with status transitions for students.

### Backend
- [x] Add `Task` model to Prisma schema (no `TaskDependency` yet)
- [x] `POST /api/v1/projects/:id/tasks` — Teacher: create task (validate `weight`, `priority`, `estimatedHours`)
- [x] `GET /api/v1/projects/:id/tasks` — Both: list tasks with statuses
- [x] `PATCH /api/v1/tasks/:id` — Teacher: edit task
- [x] `DELETE /api/v1/tasks/:id` — Teacher: delete task
- [x] `PATCH /api/v1/tasks/:id/status` — Student: advance status (`TODO → IN_PROGRESS → DONE`)
- [x] Server-side status transition validation — invalid transitions return 422

### Frontend
- [x] `/projects/:id/tasks` page: task list with status badges (colors per Design System §4.5)
- [x] Create/edit task modal (Teacher) with React Hook Form + Zod
- [x] Status action buttons on task card (Student)

### ✅ Acceptance Criteria
- Teacher can create, edit, and delete tasks
- Student sees all project tasks with correct fields and status badges
- Status advances only along the allowed chain (`TODO → IN_PROGRESS → DONE`)
- Invalid transitions are rejected on both client and server
- Badge colors match the Design System specification

---

## Phase 5 — Task Dependencies & DAG Validation

**Goal:** Finish-to-Start dependencies with cycle prevention and automatic task blocking.

### Backend
- [x] Add `TaskDependency` model to Prisma schema (unique composite index on `fromTaskId + toTaskId`)
- [x] `POST /api/v1/projects/:id/dependencies` — Teacher: add dependency (cycle detection via DFS; reject with HTTP 422 on cycle)
- [x] `DELETE /api/v1/dependencies/:id` — Teacher: remove dependency
- [x] Availability recalculation service: a task is `BLOCKED` if any predecessor is not `DONE`
- [x] Trigger recalculation on every status change to `DONE`
- [x] Task list endpoint returns `blockedBy: string[]` — names of unfinished predecessors

### Frontend
- [x] `BLOCKED` badge on task card (red, per Design System §4.5)
- [x] Tooltip on blocked task listing all unfinished prerequisites (FR-DEP-04)
- [x] Teacher UI: select two tasks and create a dependency between them
- [x] Display and delete existing dependencies

### ✅ Acceptance Criteria
- Adding dependency `A → B` blocks task `B` while `A` is not `DONE`
- Completing task `A` automatically unblocks `B`
- A dependency that would create a cycle is rejected with HTTP 422 and a clear message
- Tooltip on a blocked task shows the correct list of blocking tasks
- Duplicate dependency is rejected

---

## Phase 6 — Grading Module *(parallel with Phase 5)*

**Goal:** Task submission queue, teacher grading, and student grade dashboard.

### Backend
- [x] Add `TaskSubmission` and `Grade` models to Prisma schema
- [x] `POST /api/v1/tasks/:id/submit` — Student: submit task (with `actualHours` and optional comment); only allowed when status is `IN_PROGRESS`
- [x] `GET /api/v1/projects/:id/submissions` — Teacher: pending submission queue
- [x] `POST /api/v1/submissions/:id/grade` — Teacher: assign score and optional comment
- [x] `GET /api/v1/users/me/grades` — Student: all received grades

### Frontend
- [x] "Submit for Review" button on `IN_PROGRESS` task cards (includes `actualHours` field + optional comment)
- [x] Teacher page `/projects/:id/submissions`: submission queue (student name, task, time, comment)
- [x] Grading modal (Teacher): score input + optional comment
- [x] Student page `/grades`: table of all grades (task, score, comment, date)

### ✅ Acceptance Criteria
- Student can submit a task with `actualHours`; it appears in the teacher's queue
- Submitting a task not in `IN_PROGRESS` state is rejected
- Teacher assigns a grade; it immediately appears in the student's grades page
- All grade fields (score, comment, date) are displayed correctly

---

## Phase 7 — Analytics: Mathematical Model (Backend)

**Goal:** Implement all algorithms from SRS §7 in `AnalyticsService`; expose via API.

### Backend
- [x] Topological sort (Kahn's algorithm)
- [x] Forward pass: ES / EF for every task
- [x] Backward pass: LS / LF for every task
- [x] Float calculation; critical path extraction (all tasks where `Float = 0`)
- [x] Progress calculation: `P = Σ w(v)[DONE] + 0.5 · Σ w(v)[IN_PROGRESS]`
- [x] Velocity: `Σ actualHours / Σ estimatedHours` for completed tasks (default `1.0` when no tasks done)
- [x] Forecast: `T_forecast = T_now + T_remaining / velocity`
- [x] Overdue task detection
- [x] `GET /api/v1/projects/:id/analytics` — returns full payload: nodes with CPM attributes, critical path list, progress, forecast, overdue tasks

### ✅ Acceptance Criteria
- All formulas from SRS §7 produce correct results against a hand-verified test project
- Tasks with `Float = 0` are correctly identified as the critical path
- With no completed tasks: velocity = 1.0, forecast = planned end date
- With `actualHours > estimatedHours`: velocity < 1.0, forecast shifts forward
- API response time < 1 second for a project with 200 tasks

---

## Phase 8 — Analytics: Visualization (Frontend)

**Goal:** Interactive DAG and all analytics sections rendered on the analytics page.

### Frontend
- [x] `/projects/:id/analytics` page with React Flow DAG:
  - Nodes color-coded by task status (Design System §4.5)
  - Critical path edges/nodes highlighted in amber/orange
  - Hover tooltip per node: name, status, weight, priority, ES, EF, Float
- [x] **Progress section**: weighted progress percentage + Recharts chart of task counts by status
- [x] **Critical Path section**: tasks in topological order, ES / EF / LS / LF / Float per task, total critical path duration
- [x] **Forecast section**: velocity coefficient, forecasted completion date, deviation from planned end date (in days), warning list of overdue tasks

### ✅ Acceptance Criteria
- All FR-ANAL-01 through FR-ANAL-04 are implemented
- DAG renders correctly with React Flow; critical path is visually distinct
- Tooltip displays all required fields
- Forecast section correctly reflects velocity-adjusted estimates

---

## Phase 9 — Polish & Cross-Cutting Concerns

**Goal:** UX completeness, error handling, and full Design System compliance.

- [x] Global Error Boundary on the frontend
- [x] Toast notifications for successful and failed mutations
- [x] Loading states for all async operations (skeletons or spinners)
- [x] Full Design System compliance: colors (§4.2), Inter typography (§4.3), spacing, border-radius, button styles, hover states (§4.6)
- [x] Weight sum validation: tasks in a project must sum to 1.0 — enforced on server, hinted in UI
- [x] Full Ukrainian localization — every UI string reviewed
- [x] Ownership checks: Teacher can only edit/delete their own projects and tasks (returns 403 otherwise)
- [x] Empty state handling: no projects, no tasks, no grades — no broken layouts

### ✅ Acceptance Criteria
- All UI text is in Ukrainian
- API errors surface as readable messages (not raw "Network Error")
- Empty states render gracefully across all pages
- Teacher cannot modify another teacher's project (returns 403)
- No visual regressions in latest Chrome, Firefox, and Edge

---

## Phase 10 — Demo Seed Data

**Goal:** Single seed script that populates the database with realistic, carefully crafted data to demonstrate every single feature of the platform — including DAG visualization, CPM analytics, velocity forecast, grading, and all task/dependency states.

---

### Backend

#### Users
- [x] Seed **2 Teachers**: `teacher1@demo.com` / `teacher2@demo.com` (password: `Demo1234!`)
- [x] Seed **4 Students**: `student1@demo.com` / `student2@demo.com` / `student3@demo.com` / `student4@demo.com` (password: `Demo1234!`)

#### Projects
- [x] Seed **3 Projects**:
  - `"Розробка веб-застосунку"` — owned by teacher1, students 1 & 2 enrolled, deadline in the future — **primary demo project** (used for full analytics demonstration)
  - `"Мобільний додаток"` — owned by teacher1, students 3 & 4 enrolled, deadline in the future
  - `"Система аналізу даних"` — owned by teacher2, student1 enrolled, deadline in the **past** (demonstrates overdue warnings in Forecast section)

#### Tasks — Primary Project (`"Розробка веб-застосунку"`)
- [x] Seed **minimum 10 tasks** with the following constraints:
  - `weight` values must sum exactly to `1.0`
  - All four statuses must be represented: `TODO`, `IN_PROGRESS`, `DONE`, `BLOCKED`
  - `priority` values must include: `LOW`, `MEDIUM`, `HIGH`
  - `estimatedHours` set deliberately; `actualHours` on `DONE` tasks must differ from `estimatedHours` to produce **velocity ≠ 1.0**
  - At least **3 tasks** must be `DONE` (required for velocity calculation)
  - At least **2 tasks** must be `IN_PROGRESS`
  - At least **2 tasks** must be `BLOCKED` (blocked by unfinished predecessors)
  - At least **2 tasks** must be `TODO` (available, not blocked)

#### Tasks — Secondary Projects
- [x] Seed **5–6 tasks** per secondary project with mixed statuses (enough to render a DAG and show progress)

#### Task Dependencies — DAG Design
- [x] Seed **minimum 10 dependencies** in the primary project forming a **non-trivial DAG** with the following properties:
  - The graph must have **at least 2 source nodes** (no incoming edges) and **at least 2 sink nodes** (no outgoing edges)
  - The critical path must pass through **at least 5 tasks** (Float = 0 on those tasks)
  - **At least 2 tasks** must have Float > 0 (non-critical, demonstrating slack)
  - **At least 1 task** has **multiple predecessors** (fan-in node)
  - **At least 1 task** has **multiple successors** (fan-out node)
  - All `BLOCKED` tasks must have at least one predecessor that is not `DONE`
  - The graph must be a valid DAG — no cycles
- [x] Seed **3–4 dependencies** in each secondary project

#### Analytics Verification (enforced by seed design)
- [x] `actualHours` on completed tasks must be set so that **velocity < 1.0** (i.e., tasks took longer than estimated) in the primary project — this shifts the forecast forward and demonstrates the forecast warning
- [x] The overdue project (`"Система аналізу даних"`) must have at least 1 incomplete task past its deadline — demonstrates overdue task detection
- [x] CPM forward/backward pass must produce **distinct ES, EF, LS, LF values** across tasks — avoid degenerate linear chains where all floats are 0

#### Submissions & Grading
- [x] Seed **3 TaskSubmissions** in the primary project:
  - 2 submissions with status `PENDING` (appear in teacher's submission queue)
  - 1 submission already graded
- [x] Seed **3 Grade** records with varying scores (e.g., 85, 70, 95) and comments — linked to student1 and student2

#### Seed Script Quality
- [x] Script is **idempotent** — runs `deleteMany` in reverse dependency order before inserting, so re-running never fails
- [x] All passwords hashed with **bcrypt** (same rounds as production config)
- [x] Script prints a structured summary on completion:
```
  ✅ Seed complete
     Users:        6
     Projects:     3
     Tasks:        21
     Dependencies: 17
     Submissions:  3
     Grades:       3
```

---

### ✅ Acceptance Criteria

#### Authentication & Roles
- `npx prisma db seed` completes without errors on a clean database
- Re-running `npx prisma db seed` also completes without errors (idempotency)
- All 6 accounts are immediately usable after seeding

#### Project & Task Management
- Teacher1 sees 2 projects on `/projects`; teacher2 sees 1
- Each student sees only the project they are enrolled in
- Task list shows all four status badges (`TODO`, `IN_PROGRESS`, `DONE`, `BLOCKED`) in the primary project
- `BLOCKED` tasks display a tooltip listing the names of all unfinished prerequisites

#### DAG & React Flow Visualization
- `/projects/:id/analytics` renders a React Flow graph with all 10+ nodes and edges
- Critical path nodes/edges are visually highlighted (amber/orange)
- Non-critical tasks with Float > 0 are visually distinct from critical ones
- Hovering any node shows the tooltip with: name, status, weight, priority, ES, EF, Float
- Fan-in and fan-out nodes are clearly visible in the graph layout

#### CPM Analytics
- Critical Path section lists tasks in topological order with correct ES / EF / LS / LF / Float values
- At least 2 tasks show Float > 0
- Total critical path duration is displayed

#### Progress & Velocity
- Progress bar reflects the weighted formula: `P = Σ w(v)[DONE] + 0.5 · Σ w(v)[IN_PROGRESS]`
- Recharts status distribution chart renders with correct counts per status
- Velocity coefficient is displayed and is **not 1.0** (because `actualHours ≠ estimatedHours`)

#### Forecast & Overdue
- Forecast section shows velocity-adjusted completion date that differs from the planned end date
- The overdue project shows at least 1 task in the overdue warnings list
- Deviation from planned end date is displayed in days

#### Grading
- Teacher sees 2 pending submissions in `/projects/:id/submissions`
- Teacher can open the grading modal and assign a score
- Student1 and student2 see their grades on `/grades` with score, comment, and date

---

## Phase 11 — Docker: Single-Command Launch

**Goal:** Anyone can run `docker compose up --build` on a fresh machine and get the entire platform running — DB, migrations, seed data, backend API, and frontend UI — with no prior setup.

### Infrastructure

- [x] `.dockerignore` — excludes `node_modules/`, `dist/`, `src/generated/`, `.env`, `.git/` from Docker build context
- [x] `docker-compose.yml` — `db` (postgres:16-alpine, healthcheck, named volume), `backend` (depends on `db` health), `frontend` (nginx, depends on backend); single `docker compose up --build` command
- [x] `backend/Dockerfile` — multi-stage: builder (npm ci + prisma generate + nest/webpack build); production (apk build tools for bcrypt, npm ci, prisma generate for seed, copies dist + prisma files + tsconfig files + entrypoint)
- [x] `backend/docker-entrypoint.sh` — `prisma migrate deploy` → `prisma db seed` (idempotent) → `exec node dist/main`
- [x] `frontend/Dockerfile` — multi-stage: builder (npm ci + vite build); production nginx:alpine serving `frontend/dist/`
- [x] `frontend/nginx.conf` — `location /api/` proxied to `http://backend:3000`; `location /` SPA routing via `try_files`
- [x] `backend/src/main.ts` — CORS origin made configurable via `CORS_ORIGIN` env var (fallback: `http://localhost:5173`)

### ✅ Acceptance Criteria

- `docker compose up --build` completes without errors on a fresh machine with Docker installed
- `http://localhost:5173` loads the Ukrainian login page
- Login as `teacher1@demo.com` / `Demo1234!` shows the project list
- `GET http://localhost:3000/api/v1/health` returns `{ "status": "ok" }`
- Analytics page at `/projects/:id/analytics` renders the React Flow DAG
- `docker compose down -v && docker compose up` re-seeds the database without errors (idempotency)