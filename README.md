# Student Project Management Platform

## Prerequisites

- **Node.js 20+**
- **PostgreSQL 15+** running on port 5432

---

## Quick Start

### 1. Create the database

```sql
psql -U postgres
CREATE DATABASE students_projects;
\q
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment

```bash
cp backend/.env.example backend/.env
```

Edit `backend/.env`:

```env
DATABASE_URL="postgresql://postgres:<password>@localhost:5432/students_projects?schema=public"
JWT_SECRET="<run: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))">"
PORT=3000
```

### 4. Run migrations

```bash
cd backend && npx prisma migrate deploy && cd ..
```

### 5. Seed demo data

```bash
cd backend && npx prisma db seed && cd ..
```

Demo accounts (password: `Demo1234!`):

| Email | Role |
|-------|------|
| teacher1@demo.com | Викладач |
| teacher2@demo.com | Викладач |
| student1@demo.com | Студент |
| student2@demo.com | Студент |
| student3@demo.com | Студент |
| student4@demo.com | Студент |

### 6. Start the backend

```bash
npm run start:dev
```

Wait for: `[NestApplication] Nest application successfully started`

- API: `http://localhost:3000/api/v1`
- Swagger: `http://localhost:3000/api/docs`

### 7. Start the frontend

Open a second terminal:

```bash
npm run dev
```

Open **http://localhost:5173**

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| `migrate deploy` fails | Check `DATABASE_URL` in `backend/.env` |
| `db seed` fails with ECONNREFUSED | PostgreSQL is not running — start it first |
| Port 3000 in use | Change `PORT` in `backend/.env` |
| Frontend blank page | Start the backend first |
