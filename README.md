# Project TW

A browser strategy game. Players sign in, enter a shared world, and see the settlements they own. The current build is a local foundation: authentication, a PostgreSQL database, and the world/settlement relationship. Combat, the economy, and deployment are still ahead.

## Repository layout

```text
apps/web        React + Vite client
apps/server     Fastify API
apps/worker     Process for future scheduled game actions
packages/contracts  Shared API response types
docs            Game design, architecture, and roadmap
```

The web app, server, and worker belong in this one repository. They share the contracts package and the database migrations.

## Prerequisites

- Node.js 20.9 or newer
- npm
- Docker Desktop

This project publishes PostgreSQL on port **5433** because a local PostgreSQL installation may already be using port 5432.

## Setup

From the repository root:

```bash
npm install
docker compose up -d
```

Create `apps/web/.env`:

```text
VITE_CLERK_PUBLISHABLE_KEY=pk_test_...
```

Create `apps/server/.env`:

```text
DATABASE_URL=postgresql://game:game@localhost:5433/game
CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
```

Use the development keys from the linked Clerk application. The database password above is only the local Docker default from `docker-compose.yml`.

Both `.env` files are gitignored. Do not prefix the Clerk secret with `VITE_`; that would expose it in the browser bundle.

Apply the database structure:

```bash
npm run migrate -w server
```

Run the migration only after its SQL file contains the intended statements. The migration tool records a filename as complete and will not run that file again.

## Development

From the repository root, start the web app, API, and worker together:

```bash
npm run dev
```

Each line of output is prefixed with `web`, `server`, or `worker`. Ctrl+C stops all three. To run one process on its own:

```bash
npm run dev:web
npm run dev:server
npm run dev:worker
```

- Web app: the address printed by Vite, normally `http://localhost:5173`
- API: `http://localhost:3001`
- PostgreSQL on your machine: `localhost:5433`

The Vite dev server proxies `/health` and `/worlds` to the API. Restart the web app after changing `apps/web/.env`, and restart the server after changing `apps/server/.env`.

Sign in at `/sign-in`, or create an account at `/sign-up`. The server verifies the Clerk token and creates a row in `users` the first time that account requests its settlements. A settlement appears only when its `owner_user_id` matches that user.

## Useful commands

```bash
npm run migrate -w server
npm run migrate:down -w server
docker compose exec postgres psql -U game -d game
```

Create a new migration from `apps/server` before writing its SQL:

```bash
npx node-pg-migrate create migration-name --migration-file-language sql
```

## Current behavior

- Email sign-in is handled by Clerk at `/sign-in` and `/sign-up`. Game pages require a signed-in player.
- `GET /health` is public.
- `GET /worlds` requires a signed-in user and returns every world.
- `GET /worlds/:worldId/settlements` returns only settlements owned by the signed-in user.
- The worker starts, but it does not process game actions yet.

## Design notes

The longer design and implementation documents are in `docs/`:

- `GAME_DESIGN.md`
- `MVP_SPEC.md`
- `TECHNICAL_ARCHITECTURE.md`
- `ROADMAP.md`
