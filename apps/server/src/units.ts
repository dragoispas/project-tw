import type { PoolClient } from 'pg'
import type { BattleReport, TroopKind, Unit, UnitCommand, UnitList } from '@game/contracts'
import { storageCapacity } from './buildings.js'
import { emptyStack, fight, shareSurvivors, type TroopStack } from './combat.js'
import { db } from './db.js'
import { isTroopKind, troopFoodUpkeep, troops } from './troops.js'

type UnitRow = {
  id: string
  name: string
  stationed_settlement_id: string | null
  food_supply: number
  supply_updated_at: Date
  housed: boolean
}

export async function listUnits(worldId: string, userId: string, worldSpeed: number) {
  const client = await db.connect()

  try {
    await client.query('BEGIN')
    await settle(client, worldId, worldSpeed)
    const units = await readUnits(client, worldId, userId)
    const incoming = await readIncoming(client, worldId, userId)
    const hosted = await readHosted(client, worldId, userId)
    await client.query('COMMIT')
    return { units, incoming, hosted }
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}

export async function listReports(worldId: string, userId: string) {
  const result = await db.query<{
    id: string
    unit_name: string
    settlement_id: string
    winner: 'attacker' | 'defender'
    captured: boolean
    summary: string
    created_at: Date
    attacker_user_id: string
  }>(
    `SELECT id, unit_name, settlement_id, winner, captured, summary, created_at, attacker_user_id
     FROM battle_reports
     WHERE world_id = $1
       AND (attacker_user_id = $2 OR defender_user_id = $2)
     ORDER BY created_at DESC
     LIMIT 20`,
    [worldId, userId],
  )
  return result.rows.map((row): BattleReport => ({
    id: row.id,
    unitName: row.unit_name,
    settlementId: row.settlement_id,
    winner: row.winner,
    captured: row.captured,
    summary: row.summary,
    createdAt: row.created_at.toISOString(),
    youAre: row.attacker_user_id === userId ? 'attacker' : 'defender',
  }))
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
    await settle(client, worldId, worldSpeed)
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
    await settle(client, worldId, worldSpeed)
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
    await settle(client, worldId, worldSpeed)
    const unit = await lockedUnit(client, worldId, unitId)
    if (!unit.stationed_settlement_id) throw new Error('This unit is travelling')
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
    await settle(client, worldId, worldSpeed)
    const unit = await lockedUnit(client, worldId, unitId)
    if (!unit.stationed_settlement_id) throw new Error('This unit is travelling')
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

export async function setRetreatOnAttack(
  worldId: string,
  userId: string,
  worldSpeed: number,
  unitId: string,
  retreatOnAttack: boolean,
) {
  const client = await db.connect()

  try {
    await client.query('BEGIN')
    await settle(client, worldId, worldSpeed)
    const unit = await lockedUnit(client, worldId, unitId)
    if (unit.owner_user_id !== userId) throw new Error('You do not command that unit')
    if (retreatOnAttack && await standingAtReturn(client, unitId)) {
      throw new Error('This unit is already at its return settlement')
    }
    await client.query(
      'UPDATE units SET retreat_on_attack = $2 WHERE id = $1',
      [unitId, retreatOnAttack],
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
    await settle(client, worldId, worldSpeed)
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
    if (!row.stationed_settlement_id) throw new Error('This unit is travelling')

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

export async function commandUnit(
  worldId: string,
  userId: string,
  worldSpeed: number,
  unitId: string,
  command: UnitCommand,
) {
  if (command.order !== 'support' && command.order !== 'attack') {
    throw new Error('Choose support or attack')
  }
  const client = await db.connect()

  try {
    await client.query('BEGIN')
    await settle(client, worldId, worldSpeed)
    const unit = await lockedUnit(client, worldId, unitId)
    if (unit.owner_user_id !== userId) throw new Error('You do not command that unit')
    if (!unit.stationed_settlement_id) throw new Error('This unit is already travelling')
    const origin = await settlementPoint(client, worldId, unit.stationed_settlement_id)
    const destination = await settlementPoint(client, worldId, command.destinationSettlementId)
    if (destination.id === origin.id) throw new Error('Choose a different settlement')
    const returnSettlementId = command.returnSettlementId
      ? command.returnSettlementId
      : await defaultReturnSettlement(client, worldId, userId, unitId, origin.id, destination.id)
    if (!(await settlementOwnedBy(client, worldId, returnSettlementId, userId))) {
      throw new Error('The return settlement has to be one you own')
    }
    if (returnSettlementId === destination.id) throw new Error('The return settlement cannot be the target')
    await settlementPoint(client, worldId, returnSettlementId)
    const selected = (await troopsFor(client, [unitId])).get(unitId) ?? {}
    await depart(
      client,
      unitId,
      origin,
      destination,
      selected,
      worldSpeed,
      false,
      command.order === 'attack' ? 'attack' : 'march',
      returnSettlementId,
    )
    await client.query('COMMIT')
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}

async function defaultReturnSettlement(
  client: PoolClient,
  worldId: string,
  userId: string,
  unitId: string,
  standingSettlementId: string,
  destinationId: string,
) {
  if (
    standingSettlementId !== destinationId
    && await settlementOwnedBy(client, worldId, standingSettlementId, userId)
  ) {
    return standingSettlementId
  }
  const previous = await client.query<{ origin_settlement_id: string | null }>(
    'SELECT origin_settlement_id FROM units WHERE id = $1',
    [unitId],
  )
  const originId = previous.rows[0]?.origin_settlement_id
  if (
    originId
    && originId !== destinationId
    && await settlementOwnedBy(client, worldId, originId, userId)
  ) {
    return originId
  }
  const owned = await client.query<{ id: string }>(
    `SELECT id FROM settlements
     WHERE world_id = $1 AND owner_user_id = $2 AND id <> $3
     ORDER BY created_at
     LIMIT 1`,
    [worldId, userId, destinationId],
  )
  const id = owned.rows[0]?.id
  if (!id) throw new Error('Choose a return settlement you own')
  return id
}

export async function retreatUnit(worldId: string, userId: string, worldSpeed: number, unitId: string) {
  const client = await db.connect()

  try {
    await client.query('BEGIN')
    await settle(client, worldId, worldSpeed)
    const trip = await client.query<{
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
    const unit = trip.rows[0]
    if (!unit) throw new Error('That unit does not exist')
    if (unit.owner_user_id !== userId) throw new Error('You do not command that unit')
    if (unit.stationed_settlement_id || !unit.origin_settlement_id) throw new Error('This unit is not travelling')
    if (unit.returning) throw new Error('This unit is already retreating')
    if (
      unit.origin_x === null || unit.origin_y === null
      || unit.destination_x === null || unit.destination_y === null
      || !unit.departs_at || !unit.arrives_at
    ) {
      throw new Error('This unit has no route')
    }
    const home = await settlementPoint(client, worldId, unit.origin_settlement_id)
    const now = await client.query<{ now: Date }>('SELECT now() AS now')
    const progress = progressBetween(unit.departs_at, unit.arrives_at, now.rows[0].now)
    const x = unit.origin_x + (unit.destination_x - unit.origin_x) * progress
    const y = unit.origin_y + (unit.destination_y - unit.origin_y) * progress
    const selected = (await troopsFor(client, [unitId])).get(unitId) ?? {}
    await depart(client, unitId, { id: home.id, x, y }, home, selected, worldSpeed, true, 'march', null)
    await client.query('COMMIT')
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}

export async function dismissUnit(worldId: string, userId: string, worldSpeed: number, unitId: string) {
  const client = await db.connect()

  try {
    await client.query('BEGIN')
    await settle(client, worldId, worldSpeed)
    const unit = await lockedUnit(client, worldId, unitId)
    if (!unit.stationed_settlement_id) throw new Error('This unit is already travelling')
    if (unit.owner_user_id === userId) throw new Error('Send your own unit from its orders')
    if (!(await settlementOwnedBy(client, worldId, unit.stationed_settlement_id, userId))) {
      throw new Error('Only the settlement owner can send this unit back')
    }
    const origin = await settlementPoint(client, worldId, unit.stationed_settlement_id)
    const destination = await returnSettlement(client, worldId, unitId, unit.owner_user_id, unit.stationed_settlement_id)
    if (!destination) throw new Error('That unit has nowhere to return')
    const selected = (await troopsFor(client, [unitId])).get(unitId) ?? {}
    await depart(client, unitId, origin, destination, selected, worldSpeed, false, 'march', null)
    await client.query('COMMIT')
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}

async function returnSettlement(
  client: PoolClient,
  worldId: string,
  unitId: string,
  ownerUserId: string,
  avoidSettlementId: string,
) {
  const previous = await client.query<{
    origin_settlement_id: string | null
    return_settlement_id: string | null
  }>(
    'SELECT origin_settlement_id, return_settlement_id FROM units WHERE id = $1',
    [unitId],
  )
  const chosen = previous.rows[0]?.return_settlement_id
  if (
    chosen
    && chosen !== avoidSettlementId
    && await settlementOwnedBy(client, worldId, chosen, ownerUserId)
  ) {
    return settlementPoint(client, worldId, chosen)
  }
  const originId = previous.rows[0]?.origin_settlement_id
  if (originId) {
    const stillOwned = await client.query(
      `SELECT id FROM settlements
       WHERE id = $1 AND world_id = $2 AND owner_user_id = $3`,
      [originId, worldId, ownerUserId],
    )
    if ((stillOwned.rowCount ?? 0) > 0) return settlementPoint(client, worldId, originId)
  }
  const owned = await client.query<{ id: string }>(
    `SELECT id FROM settlements
     WHERE world_id = $1 AND owner_user_id = $2 AND id <> $3
     ORDER BY created_at
     LIMIT 1`,
    [worldId, ownerUserId, avoidSettlementId],
  )
  const id = owned.rows[0]?.id
  if (!id) return null
  return settlementPoint(client, worldId, id)
}

async function depart(
  client: PoolClient,
  unitId: string,
  origin: { id: string, x: number, y: number },
  destination: { id: string, x: number, y: number },
  selected: Partial<Record<TroopKind, number>>,
  worldSpeed: number,
  returning: boolean,
  orderKind: 'march' | 'attack',
  returnSettlementId: string | null,
) {
  const slowest = Object.entries(selected).reduce((highest, [kind, count]) => {
    if (!count || !isTroopKind(kind)) return highest
    return Math.max(highest, troops[kind].travelMinutes)
  }, 0)
  if (slowest === 0) throw new Error('This unit has no troops')
  const distance = Math.hypot(destination.x - origin.x, destination.y - origin.y)
  const minutes = Math.max(1, Math.ceil(distance * slowest / worldSpeed))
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
    [unitId, returning, origin.id, destination.id, origin.x, origin.y, destination.x, destination.y, distance, slowest, minutes, orderKind, returnSettlementId],
  )
}

async function settlementPoint(client: PoolClient, worldId: string, settlementId: string) {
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

function progressBetween(departs: Date, arrives: Date, now: Date) {
  const total = arrives.getTime() - departs.getTime()
  if (total <= 0) return 1
  return Math.min(1, Math.max(0, (now.getTime() - departs.getTime()) / total))
}

async function settle(client: PoolClient, worldId: string, worldSpeed: number) {
  await arriveTravellers(client, worldId, worldSpeed)
  await clearRetreatAtReturn(client, worldId)
  await drainSupply(client, worldId, worldSpeed)
}

async function standingAtReturn(client: PoolClient, unitId: string) {
  const result = await client.query(
    `SELECT units.id
     FROM units
     JOIN settlements station ON station.id = units.stationed_settlement_id
     LEFT JOIN settlements return_home ON return_home.id = units.return_settlement_id
     LEFT JOIN settlements origin_home ON origin_home.id = units.origin_settlement_id
     WHERE units.id = $1
       AND units.stationed_settlement_id = COALESCE(
         CASE WHEN return_home.owner_user_id = units.owner_user_id THEN units.return_settlement_id END,
         CASE WHEN station.owner_user_id = units.owner_user_id THEN units.stationed_settlement_id END,
         CASE WHEN origin_home.owner_user_id = units.owner_user_id THEN units.origin_settlement_id END
       )`,
    [unitId],
  )
  return (result.rowCount ?? 0) > 0
}

async function clearRetreatAtReturn(client: PoolClient, worldId: string) {
  await client.query(
    `UPDATE units
     SET retreat_on_attack = false
     WHERE id IN (
       SELECT units.id
       FROM units
       JOIN settlements station ON station.id = units.stationed_settlement_id
       LEFT JOIN settlements return_home ON return_home.id = units.return_settlement_id
       LEFT JOIN settlements origin_home ON origin_home.id = units.origin_settlement_id
       WHERE units.world_id = $1
         AND units.retreat_on_attack
         AND units.stationed_settlement_id = COALESCE(
           CASE WHEN return_home.owner_user_id = units.owner_user_id THEN units.return_settlement_id END,
           CASE WHEN station.owner_user_id = units.owner_user_id THEN units.stationed_settlement_id END,
           CASE WHEN origin_home.owner_user_id = units.owner_user_id THEN units.origin_settlement_id END
         )
     )`,
    [worldId],
  )
}

async function arriveTravellers(client: PoolClient, worldId: string, worldSpeed: number) {
  const now = await client.query<{ now: Date }>('SELECT now() AS now')
  const rows = await client.query<{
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
  const troopRows = await troopsFor(client, rows.rows.map((row) => row.id))
  for (const unit of rows.rows) {
    const upkeepPerHour = troopFoodUpkeep(troopRows.get(unit.id) ?? {}) * worldSpeed
    const hours = Math.max(0, (unit.arrives_at.getTime() - unit.supply_updated_at.getTime()) / 3600000)
    const supply = Math.max(0, unit.food_supply - Math.floor(hours * upkeepPerHour))
    if (unit.order_kind === 'attack') {
      await resolveAttack(client, worldSpeed, { ...unit, food_supply: supply }, troopRows.get(unit.id) ?? {})
      continue
    }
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
      [unit.id, unit.destination_settlement_id, supply],
    )
  }
  void now
}

async function resolveAttack(
  client: PoolClient,
  worldSpeed: number,
  unit: {
    id: string
    name: string
    owner_user_id: string
    world_id: string
    food_supply: number
    destination_settlement_id: string
    return_settlement_id: string | null
    arrives_at: Date
  },
  attackers: Partial<Record<TroopKind, number>>,
) {
  const settlement = await client.query<{ owner_user_id: string | null, name: string, x: number | null, y: number | null }>(
    `SELECT owner_user_id, name, x, y
     FROM settlements
     WHERE id = $1
     FOR UPDATE`,
    [unit.destination_settlement_id],
  )
  const defenderUserId = settlement.rows[0]?.owner_user_id ?? null
  const garrison = await client.query<{ kind: string, count: number }>(
    `SELECT kind, count FROM garrison WHERE settlement_id = $1 FOR UPDATE`,
    [unit.destination_settlement_id],
  )
  const stationed = await client.query<{
    id: string
    name: string
    owner_user_id: string
    food_supply: number
    housed: boolean
    retreat_on_attack: boolean
  }>(
    `SELECT id, name, owner_user_id, food_supply, housed, retreat_on_attack
     FROM units
     WHERE stationed_settlement_id = $1
       AND id <> $2
     FOR UPDATE`,
    [unit.destination_settlement_id, unit.id],
  )
  const withdrawals: string[] = []
  const staying: typeof stationed.rows = []
  for (const row of stationed.rows) {
    if (!row.retreat_on_attack) {
      staying.push(row)
      continue
    }
    const destination = await returnSettlement(client, unit.world_id, row.id, row.owner_user_id, unit.destination_settlement_id)
    if (!destination) {
      staying.push(row)
      withdrawals.push(`${row.name} was set to retreat but had no other settlement, so it stayed.`)
      continue
    }
    if (row.housed) {
      await client.query('UPDATE units SET supply_updated_at = now() WHERE id = $1', [row.id])
    }
    const selected = (await troopsFor(client, [row.id])).get(row.id) ?? {}
    const home = await settlementPoint(client, unit.world_id, unit.destination_settlement_id)
    await depart(client, row.id, home, destination, selected, worldSpeed, false, 'march', null)
    const place = await client.query<{ name: string }>('SELECT name FROM settlements WHERE id = $1', [destination.id])
    withdrawals.push(`${row.name} retreated to ${place.rows[0]?.name ?? 'another settlement'} and did not fight.`)
  }
  const stationedTroops = await troopsFor(client, staying.map((row) => row.id))
  const groups = [
    { id: 'garrison' as const, troops: stackFrom(garrison.rows) },
    ...staying.map((row) => ({ id: row.id, troops: stackFromEntries(stationedTroops.get(row.id) ?? {}) })),
  ]
  const defenders = emptyStack()
  for (const group of groups) {
    for (const kind of Object.keys(troops) as TroopKind[]) defenders[kind] += group.troops[kind] ?? 0
  }
  const attackerStack = stackFromEntries(attackers)
  const result = fight(attackerStack, defenders)
  const defenderShares = shareSurvivors(groups, result.defender)
  await writeGarrison(client, unit.world_id, unit.destination_settlement_id, defenderShares[0] ?? emptyStack())
  for (let index = 0; index < staying.length; index += 1) {
    await writeUnitTroops(client, staying[index].id, defenderShares[index + 1] ?? emptyStack())
  }
  const attackerSurvivors = totalStack(result.attacker)
  const lines = [...withdrawals, ...result.lines]
  if (result.winner === 'defender' || attackerSurvivors === 0) {
    await returnFood(client, unit.destination_settlement_id, unit.food_supply)
    await client.query('DELETE FROM units WHERE id = $1', [unit.id])
    lines.push(`The attackers' remaining food, ${unit.food_supply}, was left at ${settlement.rows[0]?.name ?? 'the settlement'}.`)
    await saveReport(client, unit, defenderUserId, result.winner, false, lines)
    return
  }

  await writeUnitTroops(client, unit.id, result.attacker)
  const nobleSurvived = (result.attacker.noble ?? 0) > 0
  const alreadyOwned = defenderUserId === unit.owner_user_id
  if (nobleSurvived || alreadyOwned) {
    if (!alreadyOwned) {
      await client.query('UPDATE settlements SET owner_user_id = $2 WHERE id = $1', [unit.destination_settlement_id, unit.owner_user_id])
      lines.push(`${settlement.rows[0]?.name ?? 'The settlement'} was captured.`)
    } else {
      lines.push('The settlement already belonged to the attacker. The unit stays there.')
    }
    await client.query(
      `UPDATE units
       SET stationed_settlement_id = $2,
           housed = false,
           is_returning = false,
           food_supply = $3,
           supply_updated_at = arrives_at,
           order_kind = 'march',
           return_settlement_id = NULL,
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
      [unit.id, unit.destination_settlement_id, unit.food_supply],
    )
    await saveReport(client, unit, defenderUserId, result.winner, !alreadyOwned && nobleSurvived, lines)
    return
  }

  const returnId = unit.return_settlement_id
  if (!returnId) throw new Error('This attack has no return settlement')
  const home = await settlementPoint(client, unit.world_id, returnId)
  const target = settlement.rows[0]
  if (!target || target.x === null || target.y === null) throw new Error('That settlement has no coordinates')
  const distance = Math.hypot(home.x - target.x, home.y - target.y)
  const slowest = slowestMinutes(result.attacker)
  const minutes = Math.max(1, Math.ceil(distance * slowest / worldSpeed))
  const needed = Math.ceil(troopFoodUpkeep(result.attacker) * worldSpeed * minutes / 60)
  const stored = await client.query<{ food: number }>(
    'SELECT food FROM settlement_resources WHERE settlement_id = $1 FOR UPDATE',
    [unit.destination_settlement_id],
  )
  const raided = Math.min(stored.rows[0]?.food ?? 0, needed)
  if (raided > 0) {
    await client.query(
      'UPDATE settlement_resources SET food = food - $2 WHERE settlement_id = $1',
      [unit.destination_settlement_id, raided],
    )
  }
  lines.push(`The survivors took ${raided} food for the return. They needed ${needed}.`)
  await client.query(
    'UPDATE units SET food_supply = $2, supply_updated_at = $3 WHERE id = $1',
    [unit.id, unit.food_supply + raided, unit.arrives_at],
  )
  await depart(
    client,
    unit.id,
    { id: unit.destination_settlement_id, x: target.x, y: target.y },
    home,
    result.attacker,
    worldSpeed,
    false,
    'march',
    null,
  )
  await saveReport(client, unit, defenderUserId, result.winner, false, lines)
}

async function writeGarrison(client: PoolClient, worldId: string, settlementId: string, stack: TroopStack) {
  for (const kind of Object.keys(troops) as TroopKind[]) {
    const count = stack[kind] ?? 0
    if (count <= 0) {
      await client.query('DELETE FROM garrison WHERE settlement_id = $1 AND kind = $2', [settlementId, kind])
      continue
    }
    await client.query(
      `INSERT INTO garrison (world_id, settlement_id, kind, count)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (settlement_id, kind)
       DO UPDATE SET count = EXCLUDED.count`,
      [worldId, settlementId, kind, count],
    )
  }
}

async function writeUnitTroops(client: PoolClient, unitId: string, stack: TroopStack) {
  let any = false
  for (const kind of Object.keys(troops) as TroopKind[]) {
    const count = stack[kind] ?? 0
    if (count <= 0) {
      await client.query('DELETE FROM unit_troops WHERE unit_id = $1 AND kind = $2', [unitId, kind])
      continue
    }
    any = true
    await client.query(
      `INSERT INTO unit_troops (unit_id, kind, count)
       VALUES ($1, $2, $3)
       ON CONFLICT (unit_id, kind)
       DO UPDATE SET count = EXCLUDED.count`,
      [unitId, kind, count],
    )
  }
  if (!any) await client.query('DELETE FROM units WHERE id = $1', [unitId])
}

async function saveReport(
  client: PoolClient,
  unit: { name: string, owner_user_id: string, world_id: string, destination_settlement_id: string },
  defenderUserId: string | null,
  winner: 'attacker' | 'defender',
  captured: boolean,
  lines: string[],
) {
  await client.query(
    `INSERT INTO battle_reports (
       world_id, settlement_id, attacker_user_id, defender_user_id, unit_name, winner, captured, summary
     )
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
    [unit.world_id, unit.destination_settlement_id, unit.owner_user_id, defenderUserId, unit.name, winner, captured, lines.join('\n')],
  )
}

function stackFrom(rows: { kind: string, count: number }[]) {
  const stack = emptyStack()
  for (const row of rows) {
    if (!isTroopKind(row.kind)) continue
    stack[row.kind] = row.count
  }
  return stack
}

function stackFromEntries(troopsInUnit: Partial<Record<TroopKind, number>>) {
  const stack = emptyStack()
  for (const kind of Object.keys(troops) as TroopKind[]) stack[kind] = troopsInUnit[kind] ?? 0
  return stack
}

function totalStack(stack: TroopStack) {
  return Object.values(stack).reduce((sum, count) => sum + count, 0)
}

function slowestMinutes(stack: TroopStack) {
  return (Object.keys(troops) as TroopKind[]).reduce((highest, kind) => {
    if ((stack[kind] ?? 0) <= 0) return highest
    return Math.max(highest, troops[kind].travelMinutes)
  }, 0)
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
  return readVisibleUnits(client, worldId, `units.owner_user_id = $2`, [worldId, userId])
}

async function readHosted(client: PoolClient, worldId: string, userId: string) {
  return readVisibleUnits(
    client,
    worldId,
    `units.owner_user_id <> $2
     AND units.stationed_settlement_id IS NOT NULL
     AND station.owner_user_id = $2`,
    [worldId, userId],
  )
}

async function readIncoming(client: PoolClient, worldId: string, userId: string) {
  return readVisibleUnits(
    client,
    worldId,
    `units.owner_user_id <> $2
     AND units.arrives_at IS NOT NULL
     AND destination.owner_user_id = $2`,
    [worldId, userId],
  )
}

async function readVisibleUnits(client: PoolClient, worldId: string, where: string, params: string[]) {
  const rows = await client.query<UnitRow & {
    destination_settlement_id: string | null
    destination_name: string | null
    stationed_name: string | null
    arrives_at: Date | null
    distance: number | null
    returning: boolean
    attacking: boolean
    retreat_on_attack: boolean
    owner_user_id: string
    origin_settlement_id: string | null
    station_owner_user_id: string | null
    return_owner_user_id: string | null
    origin_owner_user_id: string | null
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
       units.order_kind = 'attack' AS attacking,
       units.retreat_on_attack,
       units.owner_user_id,
       units.origin_settlement_id,
       units.return_settlement_id,
       station.owner_user_id AS station_owner_user_id,
       return_home.owner_user_id AS return_owner_user_id,
       origin_home.owner_user_id AS origin_owner_user_id,
       destination.name AS destination_name,
       station.name AS stationed_name,
       return_home.name AS return_settlement_name
     FROM units
     LEFT JOIN settlements destination ON destination.id = units.destination_settlement_id
     LEFT JOIN settlements station ON station.id = units.stationed_settlement_id
     LEFT JOIN settlements return_home ON return_home.id = units.return_settlement_id
     LEFT JOIN settlements origin_home ON origin_home.id = units.origin_settlement_id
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
    attacking: row.attacking,
    retreatOnAttack: row.retreat_on_attack,
    canRetreatOnAttack: !standingAtOwnReturn(row),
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

function standingAtOwnReturn(unit: {
  stationed_settlement_id: string | null
  owner_user_id: string
  return_settlement_id: string | null
  return_owner_user_id: string | null
  station_owner_user_id: string | null
  origin_settlement_id: string | null
  origin_owner_user_id: string | null
}) {
  if (!unit.stationed_settlement_id) return false
  const chosen = unit.return_owner_user_id === unit.owner_user_id ? unit.return_settlement_id : null
  const here = unit.station_owner_user_id === unit.owner_user_id ? unit.stationed_settlement_id : null
  const previous = unit.origin_owner_user_id === unit.owner_user_id ? unit.origin_settlement_id : null
  return (chosen ?? here ?? previous) === unit.stationed_settlement_id
}

async function lockedUnit(client: PoolClient, worldId: string, unitId: string) {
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
