# Student Project Management Platform

A monorepo with a NestJS backend, React frontend, and shared Zod schemas.

---

## Prerequisites

Install the following before proceeding:

1. **Node.js 20+** — https://nodejs.org/en/download (choose LTS)
   - Verify: `node -v` should print `v20.x.x` or higher
2. **PostgreSQL 15+** — https://www.postgresql.org/download/windows
   - During installation, set a password for the `postgres` superuser — **remember it**
   - Default port: **5432** (keep it)
   - Verify: `psql --version`

---

## Step 1 — Create the database

Open **pgAdmin** (installed with PostgreSQL) or the **psql** terminal:

```sql
-- In psql (run as postgres user):
psql -U postgres
CREATE DATABASE students_projects;
\q
```

Or right-click **Databases** → **Create** → **Database…** in pgAdmin and name it `students_projects`.

---

## Step 2 — Clone / unzip the project

Place the project folder anywhere, for example:

```
C:\projects\students_projects\
```

Open a terminal (**PowerShell**, **Git Bash**, or **CMD**) in that folder.

---

## Step 3 — Install dependencies

From the **project root**:

```bash
npm install
```

This installs dependencies for the backend, frontend, and shared packages at once.

---

## Step 4 — Configure environment variables

Copy the example env file:

```bash
cp backend/.env.example backend/.env
```

Open `backend/.env` and fill in your values:

```env
# Replace <user> and <password> with your PostgreSQL credentials
# Default user is "postgres", password is what you set during installation
DATABASE_URL="postgresql://postgres:<your_password>@localhost:5432/students_projects?schema=public"

# Generate a random secret (run this command and paste the output):
# node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
JWT_SECRET="<paste_generated_secret_here>"

PORT=3000
```

---

## Step 5 — Run database migrations

```bash
cd backend
npx prisma migrate deploy
cd ..
```

This creates all tables in the `students_projects` database.

> If this is your first time and `migrate deploy` fails, try:
> ```bash
> cd backend
> npx prisma migrate dev --name init
> cd ..
> ```

---

## Step 6 — Start the backend

From the **project root**:

```bash
npm run start:dev
```

Wait until you see:

```
[NestApplication] Nest application successfully started
```

- API base: `http://localhost:3000/api/v1`
- Swagger UI: `http://localhost:3000/api/docs`
- Health check: `http://localhost:3000/api/v1/health`

---

## Step 7 — Start the frontend

Open a **second terminal** in the project root:

```bash
npm run dev
```

Frontend runs at: **http://localhost:5173**

---

## Using the application

1. Open **http://localhost:5173** in your browser
2. Click **Реєстрація** and create an account — choose role **Викладач** (Teacher) or **Студент** (Student)
3. Log in — you will be redirected to the dashboard
4. **As a Teacher**: create a project, add tasks, set task weights (must sum to 1.0), assign students, and publish grades
5. **As a Student**: view assigned projects, track your progress

---

## Running tests

```bash
cd backend && npm test
```

---

## Troubleshooting

| Problem | Solution |
| --- | --- |
| `npm install` fails | Make sure Node.js 20+ is installed: `node -v` |
| `prisma migrate` fails | Check `DATABASE_URL` in `backend/.env` — password, port, and DB name must be correct |
| Backend won't start | Confirm PostgreSQL is running (check Services or pgAdmin) |
| `Port 3000 already in use` | Kill the process using port 3000 or change `PORT` in `backend/.env` |
| Frontend shows blank page | Make sure the backend is running first |
| `ENOENT .env` | Run `cp backend/.env.example backend/.env` and fill in values |
