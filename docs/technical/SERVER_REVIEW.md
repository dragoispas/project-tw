# Server and database review

Reviewed 1 Dec 2026, from `apps/server` as it runs now. This is a note on what to keep and what to change. It is not a rewrite plan.

The short tidy pass below is applied. The items under "Still open" are not.

## What is in place

The API owns the rules. Each command opens one transaction, advances the world to the current time, changes one unit or settlement, and commits. Travel, food, construction, and recruitment are stored as timestamps. They are applied when someone loads settlements or units, so a late page still gets the same result.

The database refuses impossible states: troop counts above zero, food at or above zero, and a unit that is either stationed or travelling. There is no combat module. Migrations are append-only SQL. Twenty-one migration files exist. The worker package only prints that it started.

Gold is gone: no stored gold, no gold villagers, no gold reserve, and no gold mine. The map is a placeholder. Loading a settlement deletes unowned settlements and reassigns owned ones to hexes at least 2 apart. Travel time uses that hex distance.

## How a request runs

A command passes one sign-in step, which finds or creates the game user. The route then runs the rule inside `withTransaction`. A rule the player broke returns HTTP 400 with `{ "error": "..." }`. A database failure is logged and returns HTTP 500 with a short message, not the Postgres sentence.

A settlement read advances the world: construction, then due arrivals, then unhoused supplies, then resources, then recruitment. A unit read resolves arrivals and drains unhoused supplies. It does not accrue resources. `GET /worlds/:worldId/map` places hexes and does not accrue resources or resolve travel.

## Applied

**Transactions.** `withTransaction` in `db.ts` opens the connection, commits, rolls back, and releases it. Commands in units, settlements, construction, and recruitment use it.

**Sign-in.** `registerPlayer` runs before the world and account routes. `sendFailure` separates a player rule from a database error.

**Indexes.** `units_due_arrival` covers travelling units by world and arrival time. `units_stationed_settlement` covers units standing at a settlement. `settlements_world_owner` covers a player's settlements. `units (world_id, owner_user_id)` was already there.

**Stage 1 scope.** Attack, reports, scouts, and nobles are not offered. Support is the only order. Arrival stations the unit.

## Still open

**Tests.** Orders and arrivals only run against the live database. One order that departs and arrives would cover the travel path.

## Leave for after the first screens

**Locks.** Write down one lock order and use it everywhere before two players hit the same settlement often.

**Pool.** The pool is a connection string and nothing else. A dropped connection can crash the process. A stuck transaction keeps its locks. Listen for pool errors. Set an idle-in-transaction timeout so a forgotten transaction cannot sit open.

**Routes.** Sign-in is one step now. World lookup is still repeated on the routes that need a world's speed. The game rules stay in the functions they already live in.

**Worker.** The worker should call the same function that advances a world on a request. Until that function is the only place time moves, leave the worker as a placeholder.

## Keep as they are

Do not rename or squash migrations that have already been applied, including the files whose names still say initial schema. Keep the trip check and the cascade from a unit to its troops. Do not put game math in SQL. Do not add a second scheduler.
