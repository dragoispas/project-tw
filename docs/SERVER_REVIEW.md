# Server and database review

Reviewed 29 Nov 2026, from `apps/server` as it runs now. This is a note on what to keep and what to change. It is not a rewrite plan.

## What is in place

The API owns the rules. Each command opens one transaction, advances the world to the current time, changes one unit or settlement, and commits. Travel, food, and battles are stored as timestamps. They are applied when someone loads settlements or units, so a late page still gets the same result.

The database refuses impossible states: troop counts above zero, food at or above zero, and a unit that is either stationed or travelling. Combat math lives in `combat.ts`, not in SQL. Migrations are append-only SQL. The worker package only prints that it started.

Seventeen migrations are applied. There is one connection pool. Time moves on read.

## How a request runs

A command checks Clerk, finds or creates the game user, then runs the rule. A thrown rule becomes HTTP 400 with `{ "error": "..." }`. A thrown database error currently becomes a 400 as well, with the database sentence in the message.

A read of settlements or units also advances the world: arrivals are resolved, including fights, unhoused supplies drain, then resources accrue. `GET /worlds/:worldId/reports` does not advance the world, so the report list can be one read behind until a settlement or unit load runs.

## Do these before the interface grows

**Errors.** A database failure is sent back as a 400 with the Postgres message. The uuid cast bug looked like a rejected attack. Log unexpected errors and return a short message. Keep the plain sentences for rules the player broke.

**Indexes.** Every page load looks up travelling units, units standing at a settlement, and a player's settlements. Add an index on `units (arrives_at)` for travelling units, an index on `units (stationed_settlement_id)`, and an index on `settlements (world_id, owner_user_id)`. `units (world_id, owner_user_id)` already exists.

**Tests.** Combat is a pure function. Orders and arrivals only run against the live database. Test the fight function, and one order that departs and arrives. Those two checks would have caught the troop-count failure and the uuid cast.

## Leave for after the first screens

**Locks.** An attack locks the unit, then the settlement. A page load locks the settlement, then the units. Write down one lock order and use it in both paths before two players hit the same settlement often.

**Pool.** The pool is a connection string and nothing else. A dropped connection can crash the process. A stuck transaction keeps its locks. Listen for pool errors. Set an idle-in-transaction timeout so a forgotten transaction cannot sit open.

**Routes.** Each route repeats the sign-in check and the world lookup. One pre-handler for auth is enough. The game rules stay in the functions they already live in.

**Worker.** The worker should call the same function that advances a world on a request. It should not get its own copy of the battle rules. Until that function is the only place time moves, leave the worker as a placeholder.

## Keep as they are

Do not rename or squash migrations that have already been applied, including the files whose names still say initial schema. Keep the trip check, the cascade from a unit to its troops, and combat math out of SQL. Do not add a second scheduler.
