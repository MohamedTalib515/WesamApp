# Wesam تعليم — Local Development Setup

A full-stack internal training platform for Wesam automotive spare parts. Runs locally in VS Code with Node.js, pnpm, and PostgreSQL.

---

## What's inside

| Package | Purpose |
|---|---|
| `artifacts/wesam-app` | React + Vite frontend (RTL Arabic UI) |
| `artifacts/api-server` | Node.js + Express REST API |
| `lib/db` | PostgreSQL schema + Drizzle ORM |
| `lib/api-spec` | OpenAPI spec + generated client hooks |
| `lib/api-zod` | Shared Zod validation schemas |

---

## Prerequisites

Install these before starting:

1. **Node.js 20+** — https://nodejs.org/
2. **pnpm** — `npm install -g pnpm`
3. **PostgreSQL 15+** — https://www.postgresql.org/download/
   - Or use [Docker](https://hub.docker.com/_/postgres): `docker run -d -p 5432:5432 -e POSTGRES_PASSWORD=password postgres`

---

## Step-by-step setup

### 1. Install dependencies

```bash
pnpm install
```

### 2. Set up the database

Create a PostgreSQL database named `wesam`:

```bash
# Connect to PostgreSQL
psql -U postgres

# Inside psql:
CREATE DATABASE wesam;
\q
```

### 3. Configure environment variables

**API Server** — copy and edit:
```bash
cp artifacts/api-server/.env.example artifacts/api-server/.env
```
Edit `artifacts/api-server/.env`:
```
PORT=3001
DATABASE_URL=postgresql://postgres:password@localhost:5432/wesam
```

**Frontend** — copy and edit:
```bash
cp artifacts/wesam-app/.env.example artifacts/wesam-app/.env
```
Edit `artifacts/wesam-app/.env`:
```
PORT=5173
BASE_PATH=/
VITE_API_BASE_URL=http://localhost:3001
```

**Database lib** — copy and edit:
```bash
cp lib/db/.env.example lib/db/.env
```
Edit `lib/db/.env`:
```
DATABASE_URL=postgresql://postgres:password@localhost:5432/wesam
```

### 4. Push the database schema

```bash
cd lib/db
pnpm run push
cd ../..
```

### 5. Run both servers

Open **two terminals**:

**Terminal 1 — API Server:**
```bash
cd artifacts/api-server
cp src/index.local.ts src/index.ts   # use the local-ready entry point
pnpm run dev
```

**Terminal 2 — Frontend:**
```bash
cd artifacts/wesam-app
# Use the local Vite config (no Replit plugins)
npx vite --config vite.local.config.ts --host
```

Open http://localhost:5173 in your browser.

---

## What changed for local use

The original project uses three Replit-only Vite plugins that don't work outside Replit:

| Plugin | Purpose in Replit | Local replacement |
|---|---|---|
| `@replit/vite-plugin-runtime-error-modal` | Error overlay in Replit IDE | Vite's built-in error overlay |
| `@replit/vite-plugin-cartographer` | Replit file navigation | Not needed locally |
| `@replit/vite-plugin-dev-banner` | Replit dev banner | Not needed locally |

The file `artifacts/wesam-app/vite.local.config.ts` is a clean config with these removed. The original `vite.config.ts` is untouched so the Replit environment still works.

Similarly, `artifacts/api-server/src/index.local.ts` provides a version of the server entry point that uses `PORT=3001` as a default instead of throwing when `PORT` is not set.

---

## Admin Panel

- Default password: `wesam2025`
- Go to `/admin` and enter the password
- You can change the password from inside the admin panel

---

## VS Code recommended extensions

Install these from the Extensions sidebar (`Ctrl+Shift+X`):

- **ESLint** — `dbaeumer.vscode-eslint`
- **Prettier** — `esbenp.prettier-vscode`
- **Tailwind CSS IntelliSense** — `bradlc.vscode-tailwindcss`
- **TypeScript** — built-in
- **PostgreSQL** — `cweijan.vscode-postgresql-client2` (optional, for DB browsing)

---

## Project structure

```
wesam-taleem/
├── artifacts/
│   ├── wesam-app/          # React frontend
│   │   ├── src/
│   │   │   ├── pages/      # Home, Cars, Training, Admin, Branches, Customers
│   │   │   ├── components/ # Shared UI components
│   │   │   └── lib/        # API client, utilities
│   │   ├── vite.config.ts          # Original (Replit)
│   │   └── vite.local.config.ts   # Local / VS Code
│   └── api-server/         # Express API
│       └── src/
│           ├── routes/     # cars, parts, flashcards, game, branches, customers
│           ├── index.ts           # Original (Replit)
│           └── index.local.ts     # Local / VS Code
├── lib/
│   ├── db/                 # Drizzle schema + migrations
│   ├── api-spec/           # OpenAPI spec
│   └── api-zod/            # Shared Zod schemas
└── README.md
```

---

## Common issues

**`DATABASE_URL must be set` error**
→ Make sure you created the `.env` files in all three locations (api-server, wesam-app, lib/db).

**Port already in use**
→ Change `PORT` in the `.env` file to a free port (e.g. `3002` for the API, `5174` for the frontend). Also update `VITE_API_BASE_URL` in the frontend `.env` to match.

**`relation does not exist` SQL error**
→ Run `cd lib/db && pnpm run push` to push the schema to your local database.

**Blank page or 404 on frontend**
→ Make sure `BASE_PATH=/` is set in the frontend `.env` and you're using `vite.local.config.ts`.
