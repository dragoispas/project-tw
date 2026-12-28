import type { PoolClient } from 'pg'
import type { TroopKind, Unit } from '@game/contracts'
import { storageCapacity } from '../buildings/helpers.js'
import { troops } from '../troops/catalog.js'
import { isTroopKind } from '../troops/helpers.js'
import type { SupplyRow } from './types.js'

const returnPlaceJoins = `
  LEFT JOIN settlements station ON station.id = units.stationed_settlement_id
  LEFT JOIN settlements return_home ON return_home.id = units.return_settlement_id
  LEFT JOIN settlements origin_home ON origin_home.id = units.origin_settlement_id
`

// Locks the settlement row and returns its owner.
export async function lockSettlement(client: PoolClient, settlementId: string, worldId: string) {
  return client.query<{ owner_user_id: string | null }>(
    `SELECT owner_user_id
     FROM settlements
     WHERE id = $1
       AND world_id = $2
     FOR UPDATE`,
    [settlementId, worldId],
  )
}

// Creates a stationed unit with its name and food.
export async function insertUnit(
  client: PoolClient,
  worldId: string,
  userId: string,
  settlementId: string,
  name: string,
  food: number,
) {
  return client.query<{ id: string }>(
    `INSERT INTO units (world_id, owner_user_id, stationed_settlement_id, name, food_supply)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id`,
    [worldId, userId, settlementId, name, food],
  )
}

// Adds one troop kind to a unit.
export async function insertUnitTroop(client: PoolClient, unitId: string, kind: TroopKind, count: number) {
  await client.query(
    `INSERT INTO unit_troops (unit_id, kind, count)
     VALUES ($1, $2, $3)`,
    [unitId, kind, count],
  )
}

// Locks the unit row. Throws if it is not in this world.
export async function lockedUnit(client: PoolClient, worldId: string, unitId: string) {
  const result = await client.query<{
    owner_user_id: string
    stationed_settlement_id: string | null
    food_supply: number
    world_id: string
    housed: boolean
  }>(
    `SELECT owner_user_id, stationed_settlement_id, food_supply, world_id, housed
     FROM units
     WHERE id = $1
       AND world_id = $2
     FOR UPDATE`,
    [unitId, worldId],
  )
  const unit = result.rows[0]
  if (!unit) throw new Error('That unit does not exist')
  return unit
}

// Adds food to the unit's own supply.
export async function addSupply(client: PoolClient, unitId: string, food: number) {
  await client.query(
    `UPDATE units
     SET food_supply = food_supply + $2
     WHERE id = $1`,
    [unitId, food],
  )
}

// Sets whether the settlement feeds the unit, and restarts its supply clock.
export async function setHoused(client: PoolClient, unitId: string, housed: boolean) {
  await client.query(
    `UPDATE units
     SET housed = $2,
         supply_updated_at = now()
     WHERE id = $1`,
    [unitId, housed],
  )
}

// Locks the unit that is about to be dissolved.
export async function lockUnitForDissolve(client: PoolClient, unitId: string, worldId: string) {
  return client.query<{
    owner_user_id: string
    stationed_settlement_id: string
    food_supply: number
    world_id: string
  }>(
    `SELECT owner_user_id, stationed_settlement_id, food_supply, world_id
     FROM units
     WHERE id = $1
       AND world_id = $2
     FOR UPDATE`,
    [unitId, worldId],
  )
}

// Removes a troop count from the unit, deleting the row when it hits zero.
export async function removeUnitTroops(client: PoolClient, unitId: string, kind: TroopKind, count: number) {
  const removed = await client.query(
    `DELETE FROM unit_troops
     WHERE unit_id = $1
       AND kind = $2
       AND count = $3`,
    [unitId, kind, count],
  )
  if ((removed.rowCount ?? 0) === 1) return
  const updated = await client.query(
    `UPDATE unit_troops
     SET count = count - $3
     WHERE unit_id = $1
       AND kind = $2
       AND count > $3`,
    [unitId, kind, count],
  )
  if ((updated.rowCount ?? 0) !== 1) throw new Error('Not enough troops in the unit')
}

// Subtracts returned food from the unit.
export async function reduceSupply(client: PoolClient, unitId: string, food: number) {
  await client.query(
    `UPDATE units
     SET food_supply = food_supply - $2
     WHERE id = $1
       AND food_supply >= $2`,
    [unitId, food],
  )
}

// Whether the unit still has any troop rows.
export async function hasTroops(client: PoolClient, unitId: string) {
  const remaining = await client.query(
    'SELECT 1 FROM unit_troops WHERE unit_id = $1',
    [unitId],
  )
  return (remaining.rowCount ?? 0) > 0
}

// Deletes the unit. Its troop rows go with it.
export async function deleteUnit(client: PoolClient, unitId: string) {
  await client.query('DELETE FROM units WHERE id = $1', [unitId])
}

// The settlement this unit last left.
export async function readOriginSettlementId(client: PoolClient, unitId: string) {
  return client.query<{ origin_settlement_id: string | null }>(
    'SELECT origin_settlement_id FROM units WHERE id = $1',
    [unitId],
  )
}

// The oldest settlement this player owns, other than one id.
export async function firstOwnedSettlement(client: PoolClient, worldId: string, userId: string, exceptId: string) {
  return client.query<{ id: string }>(
    `SELECT id FROM settlements
     WHERE world_id = $1 AND owner_user_id = $2 AND id <> $3
     ORDER BY created_at
     LIMIT 1`,
    [worldId, userId, exceptId],
  )
}

// Locks a travelling unit and returns its route.
export async function lockTrip(client: PoolClient, unitId: string, worldId: string) {
  return client.query<{
    owner_user_id: string
    origin_settlement_id: string | null
    origin_x: number | null
    origin_y: number | null
    destination_x: number | null
    destination_y: number | null
    departs_at: Date | null
    arrives_at: Date | null
    returning: boolean
    stationed_settlement_id: string | null
  }>(
    `SELECT owner_user_id, origin_settlement_id, origin_x, origin_y, destination_x, destination_y,
            departs_at, arrives_at, is_returning AS returning, stationed_settlement_id
     FROM units
     WHERE id = $1 AND world_id = $2
     FOR UPDATE`,
    [unitId, worldId],
  )
}

// The database clock.
export async function serverNow(client: PoolClient) {
  const now = await client.query<{ now: Date }>('SELECT now() AS now')
  return now.rows[0].now
}

// The settlement's axial coordinates. Throws if it has none.
export async function settlementPoint(client: PoolClient, worldId: string, settlementId: string) {
  const result = await client.query<{ id: string, x: number | null, y: number | null }>(
    `SELECT id, x, y
     FROM settlements
     WHERE id = $1 AND world_id = $2`,
    [settlementId, worldId],
  )
  const settlement = result.rows[0]
  if (!settlement || settlement.x === null || settlement.y === null) {
    throw new Error('That settlement has no coordinates')
  }
  return { id: settlement.id, x: settlement.x, y: settlement.y }
}

// Writes the trip: origin, destination, distance, and arrival time.
export async function departUnit(
  client: PoolClient,
  unitId: string,
  returning: boolean,
  originId: string,
  destinationId: string,
  originX: number,
  originY: number,
  destinationX: number,
  destinationY: number,
  distance: number,
  slowest: number,
  minutes: number,
  orderKind: 'march',
  returnSettlementId: string | null,
) {
  await client.query(
    `UPDATE units
     SET housed = false,
         stationed_settlement_id = NULL,
         is_returning = $2,
         origin_settlement_id = CASE WHEN $2 THEN origin_settlement_id ELSE $3 END,
         destination_settlement_id = $4,
         origin_x = $5,
         origin_y = $6,
         destination_x = $7,
         destination_y = $8,
         distance = $9,
         slowest_minutes_per_coordinate = $10,
         order_kind = CASE WHEN $2 THEN 'march' ELSE $12 END,
         return_settlement_id = CASE WHEN $2 THEN NULL ELSE $13::uuid END,
         departs_at = now(),
         arrives_at = now() + make_interval(mins => $11::int)
     WHERE id = $1`,
    [unitId, returning, originId, destinationId, originX, originY, destinationX, destinationY, distance, slowest, minutes, orderKind, returnSettlementId],
  )
}

// The unit's chosen return settlement and the one it last left.
export async function readReturnChoice(client: PoolClient, unitId: string) {
  return client.query<{
    origin_settlement_id: string | null
    return_settlement_id: string | null
  }>(
    'SELECT origin_settlement_id, return_settlement_id FROM units WHERE id = $1',
    [unitId],
  )
}

// Whether this player still owns that settlement.
export async function settlementStillOwned(client: PoolClient, settlementId: string, worldId: string, userId: string) {
  return client.query(
    `SELECT id FROM settlements
     WHERE id = $1 AND world_id = $2 AND owner_user_id = $3`,
    [settlementId, worldId, userId],
  )
}

// Locks units whose arrival time has passed.
export async function dueArrivals(client: PoolClient, worldId: string) {
  return client.query<{
    id: string
    name: string
    owner_user_id: string
    world_id: string
    food_supply: number
    supply_updated_at: Date
    arrives_at: Date
    destination_settlement_id: string
    order_kind: string
    return_settlement_id: string | null
  }>(
    `SELECT id, name, owner_user_id, world_id, food_supply, supply_updated_at, arrives_at,
            destination_settlement_id, order_kind, return_settlement_id
     FROM units
     WHERE world_id = $1
       AND arrives_at IS NOT NULL
       AND arrives_at <= now()
     FOR UPDATE`,
    [worldId],
  )
}

// Stations an arrived unit and clears the trip.
export async function stationArrived(client: PoolClient, unitId: string, settlementId: string, supply: number) {
  await client.query(
    `UPDATE units
     SET stationed_settlement_id = $2,
         housed = false,
         is_returning = false,
         food_supply = $3,
         supply_updated_at = arrives_at,
         destination_settlement_id = NULL,
         origin_x = NULL,
         origin_y = NULL,
         destination_x = NULL,
         destination_y = NULL,
         distance = NULL,
         slowest_minutes_per_coordinate = NULL,
         departs_at = NULL,
         arrives_at = NULL
     WHERE id = $1`,
    [unitId, settlementId, supply],
  )
}

// Locks unhoused units that still have food to drain.
export async function unhousedUnits(client: PoolClient, worldId: string) {
  return client.query<SupplyRow>(
    `SELECT id, name, stationed_settlement_id, food_supply, supply_updated_at
     FROM units
     WHERE world_id = $1
       AND housed = false
       AND food_supply > 0
     FOR UPDATE`,
    [worldId],
  )
}

// Saves the unit's food and the time it was counted.
export async function writeSupply(client: PoolClient, unitId: string, supply: number, at: Date) {
  await client.query(
    `UPDATE units
     SET food_supply = $2, supply_updated_at = $3
     WHERE id = $1`,
    [unitId, supply, at],
  )
}

// Units this player owns.
export async function readUnits(client: PoolClient, worldId: string, userId: string) {
  return readVisibleUnits(client, worldId, `units.owner_user_id = $2`, [worldId, userId])
}

// Other players' units standing in this player's settlement.
export async function readHosted(client: PoolClient, worldId: string, userId: string) {
  return readVisibleUnits(
    client,
    worldId,
    `units.owner_user_id <> $2
     AND units.stationed_settlement_id IS NOT NULL
     AND station.owner_user_id = $2`,
    [worldId, userId],
  )
}

// Other players' units travelling to this player's settlement.
export async function readIncoming(client: PoolClient, worldId: string, userId: string) {
  return readVisibleUnits(
    client,
    worldId,
    `units.owner_user_id <> $2
     AND units.arrives_at IS NOT NULL
     AND destination.owner_user_id = $2`,
    [worldId, userId],
  )
}

// The shared unit list query. The caller supplies who it is for.
async function readVisibleUnits(client: PoolClient, worldId: string, where: string, params: string[]) {
  void worldId
  const rows = await client.query<SupplyRow & {
    destination_settlement_id: string | null
    destination_name: string | null
    stationed_name: string | null
    arrives_at: Date | null
    distance: number | null
    returning: boolean
    return_settlement_id: string | null
    return_settlement_name: string | null
  }>(
    `SELECT
       units.id,
       units.name,
       units.stationed_settlement_id,
       units.food_supply,
       units.housed,
       units.supply_updated_at,
       units.destination_settlement_id,
       units.arrives_at,
       units.distance::float8 AS distance,
       units.is_returning AS returning,
       units.return_settlement_id,
       destination.name AS destination_name,
       station.name AS stationed_name,
       return_home.name AS return_settlement_name
     FROM units
     LEFT JOIN settlements destination ON destination.id = units.destination_settlement_id
     ${returnPlaceJoins}
     WHERE units.world_id = $1
       AND ${where}
     ORDER BY units.created_at`,
    params,
  )
  const troopRows = await troopsFor(client, rows.rows.map((row) => row.id))
  return rows.rows.map((row): Unit => ({
    id: row.id,
    name: row.name,
    stationedSettlementId: row.stationed_settlement_id,
    foodSupply: row.food_supply,
    housed: row.housed,
    travelling: row.arrives_at !== null,
    returning: row.returning,
    returnSettlementId: row.return_settlement_id,
    returnSettlementName: row.return_settlement_name,
    destinationSettlementId: row.destination_settlement_id,
    destinationName: row.destination_name,
    stationedName: row.stationed_name,
    arrivesAt: row.arrives_at ? row.arrives_at.toISOString() : null,
    distance: row.distance,
    troops: Object.fromEntries(
      (Object.keys(troops) as TroopKind[]).map((kind) => [kind, troopRows.get(row.id)?.[kind] ?? 0]),
    ) as Unit['troops'],
  }))
}

// Locks the settlement and reports whether this player owns it.
export async function settlementOwnedBy(client: PoolClient, worldId: string, settlementId: string, userId: string) {
  const result = await client.query<{ owner_user_id: string | null }>(
    `SELECT owner_user_id
     FROM settlements
     WHERE id = $1
       AND world_id = $2
     FOR UPDATE`,
    [settlementId, worldId],
  )
  return result.rows[0]?.owner_user_id === userId
}

// Troop counts for the given units, grouped by unit.
export async function troopsFor(client: PoolClient, unitIds: string[]) {
  const grouped = new Map<string, Partial<Record<TroopKind, number>>>()
  if (unitIds.length === 0) return grouped
  const result = await client.query<{ unit_id: string, kind: string, count: number }>(
    `SELECT unit_id, kind, count
     FROM unit_troops
     WHERE unit_id = ANY($1::uuid[])`,
    [unitIds],
  )
  for (const row of result.rows) {
    if (!isTroopKind(row.kind)) continue
    const selected = grouped.get(row.unit_id) ?? {}
    selected[row.kind] = row.count
    grouped.set(row.unit_id, selected)
  }
  return grouped
}

// Puts food back in the granary, without passing its cap.
export async function returnFood(client: PoolClient, settlementId: string, amount: number) {
  if (amount <= 0) return
  const building = await client.query<{ level: number }>(
    `SELECT level
     FROM buildings
     WHERE settlement_id = $1
       AND kind = 'granary'`,
    [settlementId],
  )
  const capacity = storageCapacity('granary', building.rows[0]?.level ?? 0)
  await client.query(
    `UPDATE settlement_resources
     SET food = LEAST(GREATEST($2, food), food + $3)
     WHERE settlement_id = $1`,
    [settlementId, capacity, amount],
  )
}

// Puts troops back in the settlement garrison.
export async function returnTroops(
  client: PoolClient,
  worldId: string,
  settlementId: string,
  selected: Partial<Record<TroopKind, number>>,
) {
  for (const [kind, count] of Object.entries(selected) as [TroopKind, number][]) {
    await client.query(
      `INSERT INTO garrison (world_id, settlement_id, kind, count)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (settlement_id, kind)
       DO UPDATE SET count = garrison.count + EXCLUDED.count`,
      [worldId, settlementId, kind, count],
    )
  }
}

// Takes food from the granary. Throws if there is not enough.
export async function takeFood(client: PoolClient, settlementId: string, food: number) {
  if (food === 0) return
  const updated = await client.query(
    `UPDATE settlement_resources
     SET food = food - $2
     WHERE settlement_id = $1
       AND food >= $2`,
    [settlementId, food],
  )
  if (updated.rowCount !== 1) throw new Error('Not enough food')
}

// Takes troops from the garrison and deletes empty rows.
export async function takeTroops(client: PoolClient, settlementId: string, selected: Partial<Record<TroopKind, number>>) {
  for (const [kind, count] of Object.entries(selected) as [TroopKind, number][]) {
    const updated = await client.query(
      `UPDATE garrison
       SET count = count - $3
       WHERE settlement_id = $1
         AND kind = $2
         AND count >= $3`,
      [settlementId, kind, count],
    )
    if (updated.rowCount !== 1) throw new Error('Not enough troops in the garrison')
  }
  await client.query('DELETE FROM garrison WHERE settlement_id = $1 AND count = 0', [settlementId])
}
