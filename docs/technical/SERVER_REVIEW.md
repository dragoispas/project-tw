# Server and database review

Reviewed 29 Nov 2026, from `apps/server` as it runs now. This is a note on what to keep and what to change. It is not a rewrite plan.

The short tidy pass below is applied. The items under "Still open" are not.

## What is in place

The API owns the rules. Each command opens one transaction, advances the world to the current time, changes one unit or settlement, and commits. Travel, food, and battles are stored as timestamps. They are applied when someone loads settlements or units, so a late page still gets the same result.

The database refuses impossible states: troop counts above zero, food at or above zero, and a unit that is either stationed or travelling. Combat math lives in `combat.ts`, not in SQL. Migrations are append-only SQL. The worker package only prints that it started.

Eighteen migrations are applied. There is one connection pool. Time moves on read.

## How a request runs

A command passes one sign-in step, which finds or creates the game user. The route then runs the rule inside `withTransaction`. A rule the player broke returns HTTP 400 with `{ "error": "..." }`. A database failure is logged and returns HTTP 500 with a short message, not the Postgres sentence.

A read of settlements or units also advances the world: arrivals are resolved, including fights, unhoused supplies drain, then resources accrue. `GET /worlds/:worldId/reports` does not advance the world, so the report list can be one read behind until a settlement or unit load runs.

## Applied

**Transactions.** `withTransaction` in `db.ts` opens the connection, commits, rolls back, and releases it. Commands in units, settlements, construction, and recruitment use it.

**Sign-in.** `registerPlayer` runs before the world and account routes. `sendFailure` separates a player rule from a database error.

**Indexes.** `units_due_arrival` covers travelling units by world and arrival time. `units_stationed_settlement` covers units standing at a settlement. `settlements_world_owner` covers a player's settlements. `units (world_id, owner_user_id)` was already there.

**Return settlement.** Whether a unit is already standing at its return settlement is one SQL expression, `atReturnSettlement`, shared by the retreat setting, the clear-on-arrival update, and the unit list.

## Still open

**Tests.** Combat is a pure function. Orders and arrivals only run against the live database. Test the fight function, and one order that departs and arrives. Those two checks would have caught the troop-count failure and the uuid cast.

## Leave for after the first screens

**Locks.** An attack locks the unit, then the settlement. A page load locks the settlement, then the units. Write down one lock order and use it in both paths before two players hit the same settlement often.

**Pool.** The pool is a connection string and nothing else. A dropped connection can crash the process. A stuck transaction keeps its locks. Listen for pool errors. Set an idle-in-transaction timeout so a forgotten transaction cannot sit open.

**Routes.** Sign-in is one step now. World lookup is still repeated on the routes that need a world's speed. The game rules stay in the functions they already live in.

**Worker.** The worker should call the same function that advances a world on a request. It should not get its own copy of the battle rules. Until that function is the only place time moves, leave the worker as a placeholder.

## Keep as they are

Do not rename or squash migrations that have already been applied, including the files whose names still say initial schema. Keep the trip check, the cascade from a unit to its troops, and combat math out of SQL. Do not add a second scheduler.
