import type { PoolClient } from 'pg'
import type { TroopKind, Unit } from '@game/contracts'
import { storageCapacity } from './buildings.js'
import { db } from './db.js'
import { isTroopKind, troopFoodUpkeep, troops } from './troops.js'

type UnitRow = {
  id: string
  name: string
  stationed_settlement_id: string
  food_supply: number
  supply_updated_at: Date
  housed: boolean
}

export async function listUnits(worldId: string, userId: string, worldSpeed: number) {
  const client = await db.connect()

  try {
    await client.query('BEGIN')
    await drainSupply(client, worldId, worldSpeed)
    const units = await readUnits(client, worldId, userId)
    await client.query('COMMIT')
    return units
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}

export async function createUnit(
  worldId: string,
  userId: string,
  worldSpeed: number,
  settlementId: string,
  name: string,
  requestedTroops: Record<string, unknown>,
  food: number,
) {
  const unitName = name.trim()
  if (unitName.length < 1 || unitName.length > 40) throw new Error('Give the unit a name of 1 to 40 characters')
  if (!Number.isInteger(food) || food < 0) throw new Error('Food supply has to be a whole number')
  const selected = troopCounts(requestedTroops)

  const client = await db.connect()

  try {
    await client.query('BEGIN')
    await drainSupply(client, worldId, worldSpeed)
    const settlement = await client.query<{ owner_user_id: string | null }>(
      `SELECT owner_user_id
       FROM settlements
       WHERE id = $1
         AND world_id = $2
       FOR UPDATE`,
      [settlementId, worldId],
    )
    if (settlement.rows[0]?.owner_user_id !== userId) throw new Error('You do not own that settlement')
    await takeFood(client, settlementId, food)
    await takeTroops(client, settlementId, selected)

    const created = await client.query<{ id: string }>(
      `INSERT INTO units (world_id, owner_user_id, stationed_settlement_id, name, food_supply)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id`,
      [worldId, userId, settlementId, unitName, food],
    )
    for (const [kind, count] of Object.entries(selected) as [TroopKind, number][]) {
      await client.query(
        `INSERT INTO unit_troops (unit_id, kind, count)
         VALUES ($1, $2, $3)`,
        [created.rows[0].id, kind, count],
      )
    }
    await client.query('COMMIT')
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}

export async function advanceUnits(worldId: string, worldSpeed: number) {
  const client = await db.connect()

  try {
    await client.query('BEGIN')
    await drainSupply(client, worldId, worldSpeed)
    await client.query('COMMIT')
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}

export async function supplyUnit(
  worldId: string,
  userId: string,
  worldSpeed: number,
  unitId: string,
  food: number,
) {
  if (!Number.isInteger(food) || food <= 0) throw new Error('Food supply has to be a whole number above 0')

  const client = await db.connect()

  try {
    await client.query('BEGIN')
    await drainSupply(client, worldId, worldSpeed)
    const unit = await lockedUnit(client, worldId, unitId)
    if (!(await settlementOwnedBy(client, worldId, unit.stationed_settlement_id, userId))) {
      throw new Error('Food has to come from the settlement where the unit is standing')
    }
    await takeFood(client, unit.stationed_settlement_id, food)
    await client.query(
      `UPDATE units
       SET food_supply = food_supply + $2
       WHERE id = $1`,
      [unitId, food],
    )
    await client.query('COMMIT')
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}

export async function setUnitHousing(
  worldId: string,
  userId: string,
  worldSpeed: number,
  unitId: string,
  housed: boolean,
) {
  const client = await db.connect()

  try {
    await client.query('BEGIN')
    await drainSupply(client, worldId, worldSpeed)
    const unit = await lockedUnit(client, worldId, unitId)
    if (!(await settlementOwnedBy(client, worldId, unit.stationed_settlement_id, userId))) {
      throw new Error('Only the settlement owner can house this unit')
    }
    await client.query(
      `UPDATE units
       SET housed = $2,
           supply_updated_at = now()
       WHERE id = $1`,
      [unitId, housed],
    )
    await client.query('COMMIT')
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}

export async function dissolveUnit(
  worldId: string,
  userId: string,
  worldSpeed: number,
  unitId: string,
  requestedTroops: Record<string, unknown>,
  food: number,
) {
  if (!Number.isInteger(food) || food < 0) throw new Error('Food supply has to be a whole number')
  const selected = troopCounts(requestedTroops)

  const client = await db.connect()

  try {
    await client.query('BEGIN')
    await drainSupply(client, worldId, worldSpeed)
    const unit = await client.query<{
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
    const row = unit.rows[0]
    if (!row) throw new Error('That unit does not exist')
    if (row.owner_user_id !== userId) throw new Error('You do not command that unit')

    const station = await client.query<{ owner_user_id: string | null }>(
      `SELECT owner_user_id
       FROM settlements
       WHERE id = $1
         AND world_id = $2
       FOR UPDATE`,
      [row.stationed_settlement_id, worldId],
    )
    if (station.rows[0]?.owner_user_id !== userId) {
      throw new Error('You can only dissolve a unit into a settlement you own')
    }

    const present = await troopsFor(client, [unitId])
    const have = present.get(unitId) ?? {}
    for (const [kind, count] of Object.entries(selected) as [TroopKind, number][]) {
      if ((have[kind] ?? 0) < count) throw new Error('Not enough troops in the unit')
    }
    const dissolvingAll = (Object.keys(have) as TroopKind[]).every((kind) => selected[kind] === have[kind])
    const foodToReturn = food > row.food_supply && dissolvingAll ? row.food_supply : food
    if (foodToReturn > row.food_supply) throw new Error('Not enough food in the unit')

    await returnFood(client, row.stationed_settlement_id, foodToReturn)
    await returnTroops(client, row.world_id, row.stationed_settlement_id, selected)

    for (const [kind, count] of Object.entries(selected) as [TroopKind, number][]) {
      const removed = await client.query(
        `DELETE FROM unit_troops
         WHERE unit_id = $1
           AND kind = $2
           AND count = $3`,
        [unitId, kind, count],
      )
      if ((removed.rowCount ?? 0) === 1) continue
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
    await client.query(
      `UPDATE units
       SET food_supply = food_supply - $2
       WHERE id = $1
         AND food_supply >= $2`,
      [unitId, foodToReturn],
    )

    const remaining = await client.query(
      'SELECT 1 FROM unit_troops WHERE unit_id = $1',
      [unitId],
    )
    if ((remaining.rowCount ?? 0) === 0) {
      await client.query('DELETE FROM units WHERE id = $1', [unitId])
    }

    await client.query('COMMIT')
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}

async function drainSupply(client: PoolClient, worldId: string, worldSpeed: number) {
  const now = await client.query<{ now: Date }>('SELECT now() AS now')
  const rows = await client.query<UnitRow>(
    `SELECT id, name, stationed_settlement_id, food_supply, supply_updated_at
     FROM units
     WHERE world_id = $1
       AND housed = false
       AND food_supply > 0
     FOR UPDATE`,
    [worldId],
  )
  const troopRows = await troopsFor(client, rows.rows.map((row) => row.id))

  for (const unit of rows.rows) {
    const upkeepPerHour = troopFoodUpkeep(troopRows.get(unit.id) ?? {}) * worldSpeed
    const hours = Math.max(0, (now.rows[0].now.getTime() - unit.supply_updated_at.getTime()) / 3600000)
    const supply = Math.max(0, unit.food_supply - Math.floor(hours * upkeepPerHour))
    if (supply === unit.food_supply) continue
    await client.query(
      `UPDATE units
       SET food_supply = $2, supply_updated_at = $3
       WHERE id = $1`,
      [unit.id, supply, now.rows[0].now],
    )
  }
}

async function readUnits(client: PoolClient, worldId: string, userId: string) {
  const rows = await client.query<UnitRow>(
    `SELECT id, name, stationed_settlement_id, food_supply, housed, supply_updated_at
     FROM units
     WHERE world_id = $1
       AND owner_user_id = $2
     ORDER BY created_at`,
    [worldId, userId],
  )
  const troopRows = await troopsFor(client, rows.rows.map((row) => row.id))
  return rows.rows.map((row): Unit => ({
    id: row.id,
    name: row.name,
    stationedSettlementId: row.stationed_settlement_id,
    foodSupply: row.food_supply,
    housed: row.housed,
    troops: Object.fromEntries(
      (Object.keys(troops) as TroopKind[]).map((kind) => [kind, troopRows.get(row.id)?.[kind] ?? 0]),
    ) as Unit['troops'],
  }))
}

async function lockedUnit(client: PoolClient, worldId: string, unitId: string) {
  const result = await client.query<{
    owner_user_id: string
    stationed_settlement_id: string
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

async function settlementOwnedBy(client: PoolClient, worldId: string, settlementId: string, userId: string) {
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

async function troopsFor(client: PoolClient, unitIds: string[]) {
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

async function returnFood(client: PoolClient, settlementId: string, amount: number) {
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

async function returnTroops(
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

async function takeFood(client: PoolClient, settlementId: string, food: number) {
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

async function takeTroops(client: PoolClient, settlementId: string, selected: Partial<Record<TroopKind, number>>) {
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

function troopCounts(requested: Record<string, unknown>) {
  const selected: Partial<Record<TroopKind, number>> = {}
  for (const [kind, value] of Object.entries(requested)) {
    if (!isTroopKind(kind) || value === 0) continue
    if (typeof value !== 'number' || !Number.isInteger(value) || value < 0) {
      throw new Error('Troop counts have to be whole numbers')
    }
    if (value > 0) selected[kind] = value
  }
  if (Object.keys(selected).length === 0) throw new Error('Choose at least one troop')
  return selected
}
