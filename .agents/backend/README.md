# Backend

The game server is [`apps/server`](../../apps/server). It is a Fastify service with Postgres. Schema changes are new files in `apps/server/migrations`. Applied migration files stay as they were named.

[`apps/worker`](../../apps/worker) is the process that will finish work while no one is looking. It is not built yet. `src/index.ts` only reports that it started.

Shared request and response types live in [`packages/contracts`](../../packages/contracts) (`@game/contracts`).

What to build, and in which order, is [`docs/ROADMAP.md`](../../docs/ROADMAP.md). This folder does not copy that list.

## Scripts

From the repo root:

| Script | Command |
| --- | --- |
| Dev server | `npm run dev:server` |
| Typecheck | `npm run typecheck -w server` |
| Apply migrations | `npm run migrate -w server` |
| New migration | `npm run migrate:create -w server` |

## Issues

[issues/README.md](issues/README.md) is where a backend constraint will go once one exists.
