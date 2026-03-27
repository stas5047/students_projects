# Software Requirements Specification (SRS)
## Student Project Management Platform

---

## Table of Contents

1. [Introduction](#1-introduction)
2. [Overall Description](#2-overall-description)
3. [Technology Stack](#3-technology-stack)
4. [Design System](#4-design-system)
5. [Functional Requirements](#5-functional-requirements)
6. [Non-Functional Requirements](#6-non-functional-requirements)
7. [Mathematical Model](#7-mathematical-model)
8. [Database Schema](#8-database-schema)
9. [API Overview](#9-api-overview)
10. [Out of Scope](#10-out-of-scope)

---

## 1. Introduction

### 1.1 Purpose

This document describes the software requirements for a web-based Student Project Management Platform. It is intended to serve as the primary reference for the development team, covering all functional, non-functional, and design requirements needed to implement the system.

### 1.2 Scope

The platform allows teachers to create structured educational projects with tasks organized as a Directed Acyclic Graph (DAG). Students can join projects, execute tasks according to dependency rules, and track their progress. The system automatically evaluates project progress, identifies the critical path using the Critical Path Method (CPM), and forecasts the project completion date.

The platform UI is fully in the Ukrainian language.

### 1.3 Definitions and Acronyms

| Term | Definition |
|------|------------|
| DAG | Directed Acyclic Graph — a graph with directed edges and no cycles |
| CPM | Critical Path Method — an algorithm for identifying the longest path in a project graph |
| JWT | JSON Web Token — a stateless authentication mechanism |
| ES | Early Start — the earliest time a task can begin |
| EF | Early Finish — the earliest time a task can finish |
| LS | Late Start — the latest time a task can begin without delaying the project |
| LF | Late Finish — the latest time a task can finish without delaying the project |
| Float | Slack — the amount of time a task can be delayed without affecting the project end date |
| DTO | Data Transfer Object |
| ORM | Object-Relational Mapping |
| UUID | Universally Unique Identifier |

### 1.4 References

- Functional Plan: Student Project Management Platform (internal document)
- Prisma Documentation: https://www.prisma.io/docs
- NestJS Documentation: https://docs.nestjs.com
- React Flow Documentation: https://reactflow.dev

---

## 2. Overall Description

### 2.1 Product Perspective

The platform is a standalone full-stack web application consisting of:
- A **React** single-page application (SPA) served as the frontend
- A **NestJS** REST API backend
- A **PostgreSQL** relational database

There are no integrations with external third-party services.

### 2.2 User Roles

#### Student
- Register and log in to the system
- Browse available projects and join one
- View the task list with current statuses and dependency states
- Execute available tasks (change status: TODO → IN_PROGRESS → DONE)
- Submit a completed task for teacher review
- View personal progress and received grades
- Access the project analytics page

#### Teacher
- Register and log in to the system
- Create and manage projects
- Create tasks with parameters (title, description, weight, priority, estimated duration)
- Define Finish-to-Start dependencies between tasks
- Grade submitted tasks with a score and optional comment
- Monitor student progress within a project
- Access the project analytics page

### 2.3 Assumptions and Constraints

- A student can join only one project at a time
- Tasks are shared across all project members (no per-student task assignment)
- All task dependencies must form a valid DAG (no cycles)
- The system is a monolingual platform (Ukrainian language in UI)
- The application is designed for desktop browsers; mobile support is not required

---

## 3. Technology Stack

### 3.1 Frontend

| Technology | Version | Purpose |
|------------|---------|---------|
| React | 19.x    | UI component framework |
| TypeScript | 5.8.x   | Static typing |
| Vite | 8.x     | Build tool and dev server |
| React Router | 7.x     | Client-side routing |
| TanStack Query | 5.x     | Server state management, caching, and automatic refetch |
| Zustand | 5.x     | Lightweight client-side state management |
| React Flow | 12.x    | Interactive DAG visualization |
| Recharts | 2.x     | Progress and analytics charts |
| Tailwind CSS | 4.x     | Utility-first styling |
| React Hook Form | 7.x     | Form state and validation |
| Zod | 3.x     | Schema validation (shared with backend) |
| Axios | 1.x     | HTTP client |

**Justification:**
- **TanStack Query** enables automatic data refetch after mutations, which is critical when a task status change triggers dependency recalculation across the project.
- **React Flow** is purpose-built for interactive node-edge graphs and supports custom node rendering, tooltips, and layout algorithms out of the box — eliminating the need for low-level SVG/D3 implementation.
- **Zustand** provides sufficient client-state management without the overhead of Redux.
- **Zod** schemas can be shared between frontend and backend for consistent validation logic.

### 3.2 Backend

| Technology | Version | Purpose |
|------------|---------|---------|
| NestJS | 11.x+   | Backend framework |
| TypeScript | 5.8.x    | Static typing |
| Passport.js | 	latest       | Authentication strategy handler |
| passport-jwt | 	4.x       | JWT strategy |
| bcrypt | 	latest       | Password hashing |
| class-validator | 	0.15.x       | DTO validation via decorators |
| class-transformer | latest       | Object transformation for DTOs |

**Module structure:**

```
src/
├── auth/          — JWT authentication, guards, strategy
├── users/         — User entity and profile
├── projects/      — Project CRUD and membership
├── tasks/         — Task CRUD, status transitions, dependency management
├── analytics/     — DAG computation, CPM, forecasting
└── grading/       — Submission queue and grading
```

**Justification:**
- NestJS **Guards** enable declarative role-based access control (`@Roles('teacher')`) at the controller level.
- NestJS **Pipes** with `class-validator` provide automatic DTO validation without boilerplate.
- The modular architecture naturally maps to the platform's domain modules.

### 3.3 Database

| Technology | Version | Purpose |
|------------|---------|---------|
| PostgreSQL | 18.x    | Primary relational database |
| Prisma ORM | 7.x     | Type-safe database client and migrations |

**Justification:**
- PostgreSQL handles the relational schema (Users, Projects, Tasks, Dependencies, Grades) with referential integrity, UUID support, and transactional guarantees.
- Prisma generates a fully type-safe client from the schema file, reducing runtime errors and eliminating raw SQL for standard operations.

### 3.4 Mathematical Model Implementation

All DAG algorithms (topological sort, CPM forward/backward pass, critical path extraction, and completion forecasting) are implemented natively in TypeScript within `AnalyticsService`. No external graph library is used — Kahn's algorithm for topological sort and forward/backward pass for CPM are implemented directly. This is deliberate: the algorithms are a primary academic contribution of the thesis and must be transparent and well-documented.

---

## 4. Design System

### 4.1 Design Principles
The UI follows a minimal, functional aesthetic. The design prioritizes clarity and readability over decorative elements. Visual complexity is reserved for data-rich views (analytics, DAG visualization).

### 4.2 Color Palette

| Role | Color | Hex | Usage |
|------|------|------|------|
| Background | White | #FFFFFF | Page backgrounds, card surfaces |
| Primary text | Black | #111827 | Headings, body text, labels |
| Secondary text | Dark Gray | #4B5563 | Subtitles, metadata, hints |
| Border / Divider | Light Gray | #E5E7EB | Card borders, input borders, table lines |
| Input border | Gray | #D1D5DB | Form input borders |
| Header background | Black | #111827 | Top navigation bar |
| Header text | White | #FFFFFF | Navigation links and logo |
| Primary button | Black | #111827 | Default CTA actions (Save, Submit, Join, Register) |
| Primary button text | White | #FFFFFF | — |
| Danger button | Red | #EF4444 | Destructive actions (Delete) |
| Warning button | Amber | #F59E0B | Cautionary actions (block indicators) |
| Success button | Green | #22C55E | Positive confirmations (Approve, Mark as Done) |
| Hover state | Dark Gray | #1F2937 | Button and link hover |
| Active toggle | Black | #111827 | Selected role toggle button |
| Inactive toggle | White | #FFFFFF | Unselected role toggle button |

### 4.3 Typography

The platform uses **Inter** as the primary typeface, imported via `@fontsource/inter`. It must be explicitly included — do not rely on system UI fallback.

| Element | Font | Size | Weight |
|--------|------|------|--------|
| Logo / brand name | Inter | 18px | 700 |
| Page title | Inter | 24px | 700 |
| Section heading | Inter | 18px | 600 |
| Body text | Inter | 14px | 400 |
| Button label | Inter | 14px | 500 |
| Navigation link | Inter | 14px | 400 |
| Caption / hint | Inter | 12px | 400 |

### 4.4 Layout

- **Header**: Fixed top navigation bar with dark background (`#111827`). Contains the platform logo/name on the left and navigation links on the right (e.g., Dashboard, Projects, Tasks, Login, Register). No footer is present anywhere in the application.  
- **Content area**: Centered white card layout with consistent padding (24–32px). Cards have a light gray border (`#E5E7EB`) and border-radius of 8px. Max content width is 1280px.  
- **Auth pages (Login, Register)**: Single centered card on a white background, no sidebar.  
- **App pages (Tasks, Projects, Analytics)**: Optional sidebar for section navigation within a project.  

### 4.5 Task Status Colors

Task cards and badges use semantic colors to communicate state at a glance:

| Status | Color | Hex |
|--------|------|------|
| TODO | Gray | #6B7280 |
| IN_PROGRESS | Blue | #3B82F6 |
| DONE | Green | #22C55E |
| BLOCKED | Red | #EF4444 |

### 4.6 UI Component Guidelines

- Buttons use rounded corners (`border-radius: 6px`), clear padding (`10px 20px`), and a visible hover state (`#1F2937`).  
- Role selector on the registration form is implemented as a toggle button group (not a dropdown): two adjacent buttons labeled **"Student"** and **"Teacher"**. The active selection has a black background with white text; the inactive one has a white background with black text and a gray border.  
- Form inputs use a top-aligned label, a visible border (`#D1D5DB`), border-radius of 6px, and display inline validation error messages in red (`#EF4444`) below the field.  
- Tables use alternating row shading (`#F9FAFB`) for readability.  
- Tooltips appear on hover over blocked tasks and DAG nodes.  
- Modals are used for task creation/editing and grading dialogs.  

---

## 5. Functional Requirements

### 5.1 Authentication Module

#### FR-AUTH-01: User Registration
- The system shall allow a user to register with: first name, last name, email, password, and role (student or teacher).
- Email must be unique across the system. If a duplicate is detected, a descriptive error must be returned.
- Passwords must be hashed using bcrypt before storage.

#### FR-AUTH-02: User Login
- The system shall authenticate a user via email and password.
- On success, the system shall issue a JWT access token.
- The token shall encode the user's ID and role.

#### FR-AUTH-03: Route Protection
- All API routes (except `/auth/register` and `/auth/login`) shall require a valid JWT.
- Role-specific routes shall be protected by a role guard that returns HTTP 403 if the role does not match.

---

### 5.2 Project Management Module

#### FR-PROJ-01: Create Project (Teacher)
- A teacher can create a project with: title, description, start date, and planned end date.
- The project is associated with the creating teacher.

#### FR-PROJ-02: Edit and Delete Project (Teacher)
- A teacher can edit or delete their own projects.
- Deletion cascades to all associated tasks, dependencies, submissions, and grades.

#### FR-PROJ-03: List Projects (Student)
- A student can view a list of active projects available to join.
- Projects the student has already joined shall be indicated.

#### FR-PROJ-04: Join Project (Student)
- A student can join one project at a time.
- Joining creates a `ProjectMembership` record.
- After joining, the student can view project details and its task list.

#### FR-PROJ-05: View Project Members (Teacher)
- A teacher can view the list of students who have joined their project.

---

### 5.3 Task Management Module

#### FR-TASK-01: Create Task (Teacher)
- A teacher can create tasks within a project with the following fields:

| Field | Type | Constraints |
|-------|------|-------------|
| title | string | Required, max 255 chars |
| description | string | Optional |
| weight | float | 0.0–1.0; all weights in project must sum to 1.0 |
| priority | int | 1–5 |
| estimatedHours | float | > 0 |

#### FR-TASK-02: Edit and Delete Task (Teacher)
- A teacher can edit or delete tasks within their project.
- Deleting a task also removes all its dependency records.

#### FR-TASK-03: View Task List (Student)
- A student can view all tasks in their joined project.
- Each task displays: title, description, status, availability state, and blocking reason (if blocked).

#### FR-TASK-04: Change Task Status (Student)
- A student can advance an available task through the following state machine:
  `TODO → IN_PROGRESS → DONE`
- A task in `BLOCKED` state cannot be moved to any other state.
- When submitting a task as `DONE`, the student may optionally add a comment or result link.

#### FR-TASK-05: Automatic Availability Calculation
- When any task changes status to `DONE`, the system shall recalculate the availability of all tasks that depend on it.
- A task is `BLOCKED` if at least one of its prerequisite tasks does not have status `DONE`.

---

### 5.4 Task Dependency Module

#### FR-DEP-01: Add Dependency (Teacher)
- A teacher can define a Finish-to-Start dependency between two tasks: `fromTask → toTask`.
- `toTask` becomes available only after `fromTask` reaches `DONE`.

#### FR-DEP-02: Cycle Validation
- Before saving a new dependency, the system shall verify that adding the edge does not create a cycle in the DAG.
- If a cycle is detected, the dependency is rejected with an HTTP 422 error and a descriptive message.

#### FR-DEP-03: Delete Dependency (Teacher)
- A teacher can remove an existing dependency between two tasks.

#### FR-DEP-04: Blocked Task Tooltip
- In the task list UI, blocked tasks shall display a tooltip listing the names of all prerequisite tasks that are not yet `DONE`.

---

### 5.5 Grading Module

#### FR-GRADE-01: Submission Queue (Teacher)
- After a student submits a task as `DONE`, it appears in the teacher's review queue.
- The queue displays: student name, task name, submission time, and optional comment/link.

#### FR-GRADE-02: Assign Grade (Teacher)
- A teacher can assign a numeric score and an optional comment to a submitted task.
- The grade is stored in the `Grade` entity.

#### FR-GRADE-03: View Grades (Student)
- A student can view all received grades in their personal dashboard, including score, teacher comment, and graded date.

#### FR-GRADE-04: Record Actual Hours
- When a task is submitted as `DONE`, the student may enter the actual hours spent (`actualHours`).
- This value is used in the velocity calculation for the completion forecast.

---

### 5.6 Analytics Module

#### FR-ANAL-01: DAG Visualization
- The analytics page shall render an interactive DAG of all project tasks using React Flow.
- Nodes are color-coded by task status (TODO / IN_PROGRESS / DONE / BLOCKED).
- The critical path is highlighted in a distinct color (e.g., orange or amber).
- Hovering over a node displays a tooltip with: task name, status, weight, priority, ES, EF, and Float.

#### FR-ANAL-02: Progress Display
- The analytics page shall display overall project progress as a percentage, calculated using the weighted sum formula.
- A chart shall show task counts by status.

#### FR-ANAL-03: Critical Path Display
- The analytics page shall list all tasks on the critical path in topological order.
- For each critical task: ES, EF, LS, LF, and Float are shown.
- Total critical path duration (in hours) is displayed.

#### FR-ANAL-04: Completion Forecast
- The analytics page shall display:
  - Current velocity coefficient
  - Forecasted project completion date
  - Deviation from planned end date (in hours or days)
  - A warning list of overdue tasks if any exist

---

## 6. Non-Functional Requirements

### 6.1 Performance

- API responses for standard CRUD operations shall complete within **500ms** under normal load.
- DAG computation (CPM, forecast) shall complete within **1 second** for projects with up to **200 tasks**.

### 6.2 Security

- All passwords shall be hashed with bcrypt (min cost factor: 10).
- JWT tokens shall expire after **24 hours**.
- All protected routes shall validate the JWT on every request.
- User input shall be validated on both client (Zod) and server (class-validator) sides.
- SQL injection is prevented through Prisma's parameterized query interface.

### 6.3 Reliability

- The DAG cycle detection algorithm shall prevent any invalid dependency state from being persisted.
- Task status transitions shall be validated server-side regardless of client state.

### 6.4 Maintainability

- Backend code shall be organized into NestJS modules with clear separation of concerns.
- All database interactions shall go through the Prisma client.
- Shared Zod schemas shall be maintained in a common `shared/` directory accessible by both frontend and backend (monorepo structure).

### 6.5 Browser Compatibility

- The application shall support the latest two major versions of: Chrome, Firefox, and Edge.
- Mobile browser support is not required.

---

## 7. Mathematical Model

### 7.1 Graph Representation

A project is modeled as a directed acyclic graph:

```
G = (V, E)
```

- `V` — set of vertices (tasks)
- `E ⊆ V × V` — set of directed edges (dependencies)
- Edge `(u, v) ∈ E` means task `v` cannot start until task `u` is completed

Each vertex `v ∈ V` has attributes:
- `w(v)` — weight (contribution to progress, `Σw(v) = 1`)
- `p(v)` — priority (1–5)
- `d(v)` — estimated duration in hours
- `s(v)` — current status: `TODO | IN_PROGRESS | DONE`

### 7.2 Progress Calculation

```
P = Σ w(v)[s(v)=DONE] + α · Σ w(v)[s(v)=IN_PROGRESS]
```

Where `α = 0.5` is the partial completion coefficient for in-progress tasks.

If weights are not explicitly set: `w(v) = 1 / |V|` (uniform distribution).

### 7.3 Critical Path Method (CPM)

**Forward Pass (ES / EF):**

For source vertices (no predecessors):
```
ES(v) = 0
EF(v) = d(v)
```

For all other vertices:
```
ES(v) = max{ EF(u) : (u, v) ∈ E }
EF(v) = ES(v) + d(v)
```

**Backward Pass (LS / LF):**

For sink vertices (no successors):
```
LF(v) = EF(v)
LS(v) = LF(v) - d(v)
```

For all other vertices:
```
LF(v) = min{ LS(u) : (v, u) ∈ E }
LS(v) = LF(v) - d(v)
```

**Float (Slack):**
```
Float(v) = LS(v) - ES(v)
```

Vertices where `Float(v) = 0` form the critical path.

### 7.4 Completion Forecast

**Velocity** (computed from completed tasks):
```
velocity = Σ actualHours(v) / Σ estimatedHours(v),  for all v where s(v) = DONE
```

If no tasks are completed (denominator = 0), velocity defaults to `1.0`.

**Remaining time:**
```
T_remaining = max{ EF(v) : v ∈ V, s(v) ≠ DONE }
T_remaining_adjusted = T_remaining / velocity
T_forecast = T_now + T_remaining_adjusted
```

If `velocity < 1.0`, the team is behind schedule and the forecast shifts forward accordingly.

---

## 8. Database Schema

### 8.1 Entities

| Entity | Key Fields |
|--------|-----------|
| `User` | id (UUID), firstName, lastName, email, passwordHash, role (STUDENT \| TEACHER) |
| `Project` | id (UUID), title, description, startDate, plannedEndDate, createdById (FK → User) |
| `ProjectMembership` | id (UUID), projectId (FK → Project), userId (FK → User), joinedAt |
| `Task` | id (UUID), projectId (FK → Project), title, description, status, weight, priority, estimatedHours, actualHours |
| `TaskDependency` | id (UUID), fromTaskId (FK → Task), toTaskId (FK → Task) |
| `TaskSubmission` | id (UUID), taskId (FK → Task), studentId (FK → User), comment, submittedAt |
| `Grade` | id (UUID), taskSubmissionId (FK → TaskSubmission), teacherId (FK → User), score, comment, gradedAt |

### 8.2 Key Constraints

- `User.email` — unique index
- `TaskDependency(fromTaskId, toTaskId)` — unique composite index (no duplicate edges)
- `ProjectMembership(projectId, userId)` — unique composite index (one membership per student per project)
- All foreign keys use `ON DELETE CASCADE` where appropriate (e.g., deleting a Project cascades to Tasks)

---

## 9. API Overview

All endpoints are prefixed with `/api/v1`. Authentication is required on all routes except registration and login.

### 9.1 Auth

| Method | Endpoint | Role | Description |
|--------|----------|------|-------------|
| POST | `/auth/register` | Public | Register a new user |
| POST | `/auth/login` | Public | Login and receive JWT |

### 9.2 Projects

| Method | Endpoint | Role | Description |
|--------|----------|------|-------------|
| GET | `/projects` | Student | List available projects |
| POST | `/projects` | Teacher | Create a project |
| GET | `/projects/:id` | Both | Get project details |
| PATCH | `/projects/:id` | Teacher | Update project |
| DELETE | `/projects/:id` | Teacher | Delete project |
| POST | `/projects/:id/join` | Student | Join a project |
| GET | `/projects/:id/members` | Teacher | List project members |

### 9.3 Tasks

| Method | Endpoint | Role | Description |
|--------|----------|------|-------------|
| GET | `/projects/:id/tasks` | Both | List tasks with statuses |
| POST | `/projects/:id/tasks` | Teacher | Create a task |
| PATCH | `/tasks/:id` | Teacher | Edit a task |
| DELETE | `/tasks/:id` | Teacher | Delete a task |
| PATCH | `/tasks/:id/status` | Student | Change task status |
| POST | `/tasks/:id/submit` | Student | Submit task as done |

### 9.4 Dependencies

| Method | Endpoint | Role | Description |
|--------|----------|------|-------------|
| POST | `/projects/:id/dependencies` | Teacher | Add a dependency |
| DELETE | `/dependencies/:id` | Teacher | Remove a dependency |

### 9.5 Grading

| Method | Endpoint | Role | Description |
|--------|----------|------|-------------|
| GET | `/projects/:id/submissions` | Teacher | List submissions for review |
| POST | `/submissions/:id/grade` | Teacher | Assign a grade |
| GET | `/users/me/grades` | Student | View personal grades |

### 9.6 Analytics

| Method | Endpoint | Role | Description |
|--------|----------|------|-------------|
| GET | `/projects/:id/analytics` | Both | Get full analytics payload (DAG, CPM, forecast) |
