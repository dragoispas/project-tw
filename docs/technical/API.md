# API

The game API is the Fastify server in `apps/server`. In development it listens on port 3001. Bodies and responses are JSON. Response shapes live in `packages/contracts`.

Every route except `GET /health` requires a Clerk session. Send `Authorization: Bearer <token>`. A missing session returns `401` and `{ "error": "Not signed in" }`. The first authenticated call creates the game user from the Clerk id.

A rule the player broke returns `400` and `{ "error": "<sentence>" }`. A database failure is logged and returns `500` with a short message, not the database sentence. Commands that succeed return the refreshed list named below, not an empty body.

Loading settlements advances the world to now: construction, then due arrivals, then unhoused unit supplies, then resources, then recruitment. Loading units resolves arrivals and drains unhoused supplies. It does not accrue resources.

Troop kinds are `spearman`, `swordsman`, `archer`, `lightCavalry`, `heavyCavalry`, `ram`, and `catapult`. A player can start construction for headquarters, warehouse, granary, farm, lumber, quarry, iron mine, barracks, archery range, stable, and siege workshop. Market, wall, watchtower, and noble stay in `Buildings` and the database and are not offered. There is no gold.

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

Creates the caller's starting settlement if they do not have one, then places owned settlements on the placeholder hex map. Returns `MapSettlement[]` for owned settlements that have coordinates: `{ "id", "name", "x", "y", "ownerUserId", "distance" }`. `x` and `y` are axial hex coordinates. `distance` is the hex distance from the caller's settlement. It is `0` when the caller has no placed settlement. This read does not accrue resources or resolve travel.

### `POST /worlds/:worldId/settlements/:settlementId/assignments`

Body: `{ "food", "wood", "stone", "iron" }`, each a villager count. The caller must own the settlement. Returns `Settlement[]`.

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

Each `Unit` includes troops, food, housing, travel, and the return settlement. See `Unit` in the contracts package.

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

### `POST /worlds/:worldId/units/:unitId/command`

Body, matching `UnitCommand`:

```json
{
  "order": "support",
  "destinationSettlementId": "uuid",
  "returnSettlementId": null
}
```

`order` is `support`. The unit must be stationed, and the destination must be a different settlement. `returnSettlementId` is one of the caller's settlements, or `null` to use the default: the settlement the unit is leaving when the caller owns it, otherwise the settlement it last left, otherwise another settlement the caller owns that is not the target. The return settlement cannot be the target.

Support stations the unit on arrival. Returns `UnitList`.

### `POST /worlds/:worldId/units/:unitId/retreat`

No body. The owner turns a travelling unit around, back toward the settlement that leg left. Returns `UnitList`.

### `POST /worlds/:worldId/units/:unitId/dismiss`

No body. The owner of the settlement where a foreign unit is standing sends that unit to its return settlement. Returns `UnitList`.
