# Technical architecture

What is running now. Later stages are in `docs/ROADMAP.md`.

## Processes

- `apps/web` is the React client.
- `apps/server` is the Fastify game API. It listens on port 3001 in development.
- `apps/worker` prints that it started and does no game work.
- `packages/contracts` holds the response types shared by the client and the server.
- PostgreSQL is the only database. The server uses `node-pg` and SQL. There is one connection pool.

The browser is untrusted. Production, construction, recruitment, food, travel time, and arrival are decided on the server.

## Client

React, Vite, React Router, Clerk, and Tailwind. Public pages are Sign in (`/sign-in`) and Sign up (`/sign-up`), which render Clerk's prebuilt forms. Game pages require a signed-in player. An unsigned visit to a game URL goes to `/sign-in` and returns to that URL after login. A signed-in player is wrapped in `GameProvider`, which calls the API with the Clerk token.

Pages are Map (`/map`), Settlements (`/settlements`), a settlement (`/settlements/:settlementId`), Account (`/account`), and World (`/world`). `/` redirects to the map, and signing in opens the map unless the player was sent to sign-in from another game URL. The map is an SVG of the placeholder hexes. There is no live channel. The page updates when the player loads it or sends a command.

## Server

Fastify verifies the Clerk session. The first authenticated call creates the game user from the Clerk id. Routes live in `routes/health.ts`, `routes/users.ts`, and `routes/worlds.ts`. Rules live beside them:

- `worlds.ts` reads the world's saved config: production per villager, food upkeep, and the test speed for production and construction.
- `settlements.ts` creates a settlement, accrues resources, and assigns villagers.
- `buildings.ts` holds level costs and effects. `stageOneBuildings` is the set a player can upgrade.
- `construction.ts` and `recruitment.ts` advance and accept those queues.
- `troops.ts` holds the seven troop kinds.
- `units.ts` creates, feeds, houses, dissolves, and moves units.
- `placement.ts` is the placeholder hex map.

A command runs inside `withTransaction`. A broken rule returns 400 and `{ "error": "<sentence>" }`. A database error is logged and returns 500 with a short message.

Time moves when the game is read, not on a timer. A settlement read advances construction, arrivals, unhoused supply, resources, and recruitment. A unit read resolves arrivals and drains unhoused supply.

## Data

`worlds.config` is JSON. Settlements store axial hex coordinates in `x` and `y`. Resources are food, wood, stone, and iron. Villager columns are food, wood, stone, and iron. Buildings, construction projects, recruitment orders, garrison rows, units, and unit troops are their own tables.

A new settlement starts with headquarters, warehouse, granary, farm, lumber, quarry, iron mine, and market at level 1. Market, wall, watchtower, and noble can exist in the database. The player is not offered them. Gold columns and the gold mine are removed.

## Not in this build

No WebSockets, Redis, ORM, or request-schema library. No working worker. No combat, reports, or gold.
