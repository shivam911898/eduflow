# EduFlow — School Management System

A full-stack school management system with role-based dashboards for **admin,
teacher, student, and parent** users. Covers students, teachers, classes,
attendance, fees, assignments, results, notices, events, gallery, transport,
parent messaging, and a built-in AI assistant.

**Stack:** React 19 + Vite + Tailwind + shadcn/ui (frontend) · Hono + tRPC +
Drizzle ORM (backend) · MySQL 8 / MariaDB (database). The whole thing builds
into a single self-contained Node server that also serves the frontend.

---

## Quick start (Docker — recommended)

Requires only Docker + Docker Compose. From this folder:

```bash
docker compose up --build
```

That starts MySQL and the app together. On first boot the app automatically
creates all tables and seeds demo data. Then open:

> http://localhost:3000

Stop with `Ctrl+C`; data persists in the `db_data` volume. To wipe data and
start fresh: `docker compose down -v`.

## Demo credentials

All accounts use the password **`password123`**:

| Role    | Email                   |
|---------|-------------------------|
| Admin   | `admin@eduflow.com`     |
| Teacher | `rajesh@eduflow.com`    |
| Student | `student1@eduflow.com`  |
| Parent  | `amitshah@parent.com`   |

---

## Running without Docker

You need Node.js 20+ and a reachable MySQL 8 (or MariaDB 10.5+) database.

```bash
cp .env.example .env          # then edit DATABASE_URL + LOCAL_AUTH_SECRET
npm install
npm run build
npm start                     # serves on http://localhost:3000
```

Tables + demo data are created automatically on first boot (`AUTO_MIGRATE` /
`AUTO_SEED`). For local development with hot reload, use `npm run dev`.

---

## Configuration

All configuration is via environment variables (see `.env.example`). Only
`DATABASE_URL` is strictly required.

| Variable | Required | Default | Purpose |
|----------|----------|---------|---------|
| `DATABASE_URL` | ✅ | – | MySQL connection string `mysql://user:pass@host:port/db` |
| `PORT` | – | `3000` | HTTP port |
| `NODE_ENV` | – | – | set to `production` to run the built server |
| `LOCAL_AUTH_SECRET` | – | dev default | secret for signing login tokens — **set in production** |
| `DB_MODE` | – | `default` | `default` for normal MySQL/MariaDB; `planetscale` for PlanetScale/TiDB |
| `AUTO_MIGRATE` | – | `true` | create tables on boot |
| `AUTO_SEED` | – | `true` | insert demo data when the DB is empty |
| `APP_ID`, `APP_SECRET`, `KIMI_AUTH_URL` | – | – | optional Kimi OAuth login |
| `KIMI_OPEN_URL` | – | – | optional live AI assistant (falls back to canned answers if unset) |

The app runs fully standalone on built-in email/password auth. The Kimi
variables are optional integrations — leave them blank and everything works.

---

## Deploying elsewhere (Render / Railway / Fly / a VPS)

1. Provision a MySQL 8 database and get its connection string.
2. Deploy this folder using the included `Dockerfile` (the runtime image is
   self-contained and needs no `node_modules`).
3. Set `DATABASE_URL`, `LOCAL_AUTH_SECRET`, and `NODE_ENV=production`.

> Note: when connecting to a managed MySQL 8 over plaintext you may need to
> allow public-key retrieval or use TLS (most managed providers use TLS, which
> works out of the box). The bundled Compose database uses native-password
> auth to avoid this entirely.

---

## Database migrations

SQL migrations live in `db/migrations/` and are applied automatically on boot.
To change the schema (`db/schema.ts`) and regenerate:

```bash
npm run db:generate     # writes a new migration from the schema
```

`npm run db:push` and `npm run db:migrate` are also available for manual control.
