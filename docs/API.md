# API

The game API is the Fastify server in `apps/server`. In development it listens on port 3001. Bodies and responses are JSON. Response shapes live in `packages/contracts`.

Every route except `GET /health` requires a Clerk session. Send `Authorization: Bearer <token>`. A missing session returns `401` and `{ "error": "Not signed in" }`. The first authenticated call creates the game user from the Clerk id.

A rule the player broke returns `400` and `{ "error": "<sentence>" }`. A database failure is logged and returns `500` with a short message, not the database sentence. Commands that succeed return the refreshed list named below, not an empty body.

Loading settlements or units advances the world to now: due arrivals are resolved, including battles, then unhoused unit supplies drain, then settlement resources accrue. The report list does not advance the world.

Troop kinds are `spearman`, `swordsman`, `archer`, `scout`, `lightCavalry`, `heavyCavalry`, `ram`, `catapult`, and `noble`. Building kinds are the keys of `Buildings` in the contracts package.

## Health

### `GET /health`

No auth. Returns `{ "status": "ok" }`.

## Account

### `GET /me`

Returns the game user: `{ "id", "clerkUserId" }`.

### `GET /worlds`

Returns `World[]`: `{ "id", "name" }`, oldest first.

### `POST /worlds/:worldId/test-speed`

Body: `{ "speed": number }`. `speed` must be a whole number from 1 to 10000. It sets both production and construction speed for that world. Returns `Settlement[]` for the caller.

## Settlements

### `GET /worlds/:worldId/settlements`

Creates the caller's starting settlement if they do not have one. Advances the world. Returns `Settlement[]` owned by the caller.

A settlement includes resources, capacities, per-hour rates, villagers, buildings, projects, upgrade costs, current and next benefits, garrison, training orders, and troop offers. See `Settlement` in the contracts package.

### `GET /worlds/:worldId/map`

Creates the caller's starting settlement if they do not have one. Returns `MapSettlement[]` for every settlement in the world that has coordinates: `{ "id", "name", "x", "y", "ownerUserId", "distance" }`. `distance` is from the caller's settlement, rounded to one decimal. It is `0` when the caller has no placed settlement.

### `POST /worlds/:worldId/settlements/:settlementId/assignments`

Body: `{ "food", "wood", "stone", "iron", "gold" }`, each a villager count. The caller must own the settlement. Returns `Settlement[]`.

### `POST /worlds/:worldId/settlements/:settlementId/projects`

Body: `{ "kind": string }`, a building kind. Starts the next level. Returns `Settlement[]`.

### `POST /worlds/:worldId/settlements/:settlementId/projects/:projectId/workers`

Body: `{ "assignedWorkers": number }`. Sets how many villagers work that project. `0` pauses it. Returns `Settlement[]`.

### `POST /worlds/:worldId/settlements/:settlementId/projects/:projectId/cancel`

No body. Refunds resources by progress and removes the project. Returns `Settlement[]`.

### `POST /worlds/:worldId/settlements/:settlementId/recruitment`

Body: `{ "kind": string }`, a troop kind the settlement can train. Returns `Settlement[]`.

## Units

### `GET /worlds/:worldId/units`

Advances the world. Returns `UnitList`:

- `units`: units the caller owns
- `incoming`: other players' units travelling to a settlement the caller owns
- `hosted`: other players' units stationed at a settlement the caller owns

Each `Unit` includes troops, food, housing, travel, whether the order is an attack, the return settlement, and whether retreat-on-attack can be turned on. See `Unit` in the contracts package.

### `POST /worlds/:worldId/units`

Body:

```json
{
  "settlementId": "uuid",
  "name": "string",
  "troops": { "spearman": 1 },
  "food": 0
}
```

Creates a unit at a settlement the caller owns. Takes those troops from the garrison and that food from the granary. The name is 1 to 40 characters. At least one troop is required. `food` is a whole number, zero or more. Returns `UnitList`.

### `POST /worlds/:worldId/units/:unitId/dissolve`

Body: `{ "troops": { "spearman": 1 }, "food": 0 }`. The caller must own the unit and the settlement it is standing in. Returns the chosen troops to that garrison and the chosen food to that granary, up to granary capacity. An empty unit is removed. Returns `UnitList`.

### `POST /worlds/:worldId/units/:unitId/supply`

Body: `{ "food": number }`, a positive whole number. The caller must own the settlement where the unit is standing. Moves that food from the granary onto the unit. Returns `UnitList`.

### `POST /worlds/:worldId/units/:unitId/housing`

Body: `{ "housed": boolean }`. Only the owner of the settlement where the unit is standing can set this. While housed, the granary pays upkeep and the unit's own supply is sealed. Returns `UnitList`.

### `POST /worlds/:worldId/units/:unitId/retreat-on-attack`

Body: `{ "retreatOnAttack": boolean }`. Only the unit's owner can set this. It cannot be turned on while the unit is standing at its return settlement. When an attack arrives at the unit's station, a unit with this on leaves for its return settlement before the fight. Returns `UnitList`.

### `POST /worlds/:worldId/units/:unitId/command`

Body, matching `UnitCommand`:

```json
{
  "order": "support",
  "destinationSettlementId": "uuid",
  "returnSettlementId": null
}
```

`order` is `support` or `attack`. The unit must be stationed, and the destination must be a different settlement. `returnSettlementId` is one of the caller's settlements, or `null` to use the default: the settlement the unit is leaving when the caller owns it, otherwise the settlement it last left, otherwise another settlement the caller owns that is not the target. The return settlement cannot be the target.

Support stations the unit on arrival. Attack fights on arrival. Returns `UnitList`.

### `POST /worlds/:worldId/units/:unitId/retreat`

No body. The owner turns a travelling unit around, back toward the settlement that leg left. An attack that is retreated does not fight. Returns `UnitList`.

### `POST /worlds/:worldId/units/:unitId/dismiss`

No body. The owner of the settlement where a foreign unit is standing sends that unit to its return settlement. Returns `UnitList`.

## Reports

### `GET /worlds/:worldId/reports`

Does not advance the world. Returns up to 20 `BattleReport` rows for fights where the caller was the attacker or the defender, newest first.

```json
{
  "id": "uuid",
  "unitName": "string",
  "settlementId": "uuid",
  "winner": "attacker",
  "captured": false,
  "summary": "string",
  "createdAt": "ISO time",
  "youAre": "attacker"
}
```

`winner` is `attacker` or `defender`. `youAre` is which side the caller was on. `summary` is plain text. A neutral settlement has no defender user, so only the attacker receives that report.
