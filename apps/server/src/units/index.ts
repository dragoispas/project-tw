import type { PoolClient } from 'pg'
import type { TroopKind, UnitCommand } from '@game/contracts'
import { withTransaction } from '../db.js'
import { hexDistance } from '../map/index.js'
import { troops } from '../troops/catalog.js'
import { isTroopKind, troopFoodUpkeep } from '../troops/helpers.js'
import { progressBetween, troopCounts } from './helpers.js'
import {
  addSupply,
  deleteUnit,
  departUnit,
  dueArrivals,
  firstOwnedSettlement,
  hasTroops,
  insertUnit,
  insertUnitTroop,
  lockSettlement,
  lockTrip,
  lockUnitForDissolve,
  lockedUnit,
  readHosted,
  readIncoming,
  readOriginSettlementId,
  readReturnChoice,
  readUnits,
  reduceSupply,
  removeUnitTroops,
  returnFood,
  returnTroops,
  serverNow,
  settlementOwnedBy,
  settlementPoint,
  settlementStillOwned,
  setHoused,
  stationArrived,
  takeFood,
  takeTroops,
  troopsFor,
  unhousedUnits,
  writeSupply,
} from './queries.js'

export async function listUnits(worldId: string, userId: string, worldSpeed: number) {
  return withTransaction(async (client) => {
    await settle(client, worldId, worldSpeed)
    const units = await readUnits(client, worldId, userId)
    const incoming = await readIncoming(client, worldId, userId)
    const hosted = await readHosted(client, worldId, userId)
    return { units, incoming, hosted }
  })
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

  await withTransaction(async (client) => {
    await settle(client, worldId, worldSpeed)
    const settlement = await lockSettlement(client, settlementId, worldId)
    if (settlement.rows[0]?.owner_user_id !== userId) throw new Error('You do not own that settlement')
    await takeFood(client, settlementId, food)
    await takeTroops(client, settlementId, selected)

    const created = await insertUnit(client, worldId, userId, settlementId, unitName, food)
    for (const [kind, count] of Object.entries(selected) as [TroopKind, number][]) {
      await insertUnitTroop(client, created.rows[0].id, kind, count)
    }
  })
}

export async function advanceUnits(worldId: string, worldSpeed: number) {
  await withTransaction(async (client) => {
    await settle(client, worldId, worldSpeed)
  })
}

export async function supplyUnit(
  worldId: string,
  userId: string,
  worldSpeed: number,
  unitId: string,
  food: number,
) {
  if (!Number.isInteger(food) || food <= 0) throw new Error('Food supply has to be a whole number above 0')

  await withTransaction(async (client) => {
    await settle(client, worldId, worldSpeed)
    const unit = await lockedUnit(client, worldId, unitId)
    if (!unit.stationed_settlement_id) throw new Error('This unit is travelling')
    if (!(await settlementOwnedBy(client, worldId, unit.stationed_settlement_id, userId))) {
      throw new Error('Food has to come from the settlement where the unit is standing')
    }
    await takeFood(client, unit.stationed_settlement_id, food)
    await addSupply(client, unitId, food)
  })
}

export async function setUnitHousing(
  worldId: string,
  userId: string,
  worldSpeed: number,
  unitId: string,
  housed: boolean,
) {
  await withTransaction(async (client) => {
    await settle(client, worldId, worldSpeed)
    const unit = await lockedUnit(client, worldId, unitId)
    if (!unit.stationed_settlement_id) throw new Error('This unit is travelling')
    if (!(await settlementOwnedBy(client, worldId, unit.stationed_settlement_id, userId))) {
      throw new Error('Only the settlement owner can house this unit')
    }
    await setHoused(client, unitId, housed)
  })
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

  await withTransaction(async (client) => {
    await settle(client, worldId, worldSpeed)
    const unit = await lockUnitForDissolve(client, unitId, worldId)
    const row = unit.rows[0]
    if (!row) throw new Error('That unit does not exist')
    if (row.owner_user_id !== userId) throw new Error('You do not command that unit')
    if (!row.stationed_settlement_id) throw new Error('This unit is travelling')

    const station = await lockSettlement(client, row.stationed_settlement_id, worldId)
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
      await removeUnitTroops(client, unitId, kind, count)
    }
    await reduceSupply(client, unitId, foodToReturn)

    if (!(await hasTroops(client, unitId))) {
      await deleteUnit(client, unitId)
    }
  })
}

export async function commandUnit(
  worldId: string,
  userId: string,
  worldSpeed: number,
  unitId: string,
  command: UnitCommand,
) {
  if (command.order !== 'support') {
    throw new Error('Choose support')
  }
  await withTransaction(async (client) => {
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
      'march',
      returnSettlementId,
    )
  })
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
  const previous = await readOriginSettlementId(client, unitId)
  const originId = previous.rows[0]?.origin_settlement_id
  if (
    originId
    && originId !== destinationId
    && await settlementOwnedBy(client, worldId, originId, userId)
  ) {
    return originId
  }
  const owned = await firstOwnedSettlement(client, worldId, userId, destinationId)
  const id = owned.rows[0]?.id
  if (!id) throw new Error('Choose a return settlement you own')
  return id
}

export async function retreatUnit(worldId: string, userId: string, worldSpeed: number, unitId: string) {
  await withTransaction(async (client) => {
    await settle(client, worldId, worldSpeed)
    const trip = await lockTrip(client, unitId, worldId)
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
    const now = await serverNow(client)
    const progress = progressBetween(unit.departs_at, unit.arrives_at, now)
    const x = unit.origin_x + (unit.destination_x - unit.origin_x) * progress
    const y = unit.origin_y + (unit.destination_y - unit.origin_y) * progress
    const selected = (await troopsFor(client, [unitId])).get(unitId) ?? {}
    await depart(client, unitId, { id: home.id, x, y }, home, selected, worldSpeed, true, 'march', null)
  })
}

export async function dismissUnit(worldId: string, userId: string, worldSpeed: number, unitId: string) {
  await withTransaction(async (client) => {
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
  })
}

async function returnSettlement(
  client: PoolClient,
  worldId: string,
  unitId: string,
  ownerUserId: string,
  avoidSettlementId: string,
) {
  const previous = await readReturnChoice(client, unitId)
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
    const stillOwned = await settlementStillOwned(client, originId, worldId, ownerUserId)
    if ((stillOwned.rowCount ?? 0) > 0) return settlementPoint(client, worldId, originId)
  }
  const owned = await firstOwnedSettlement(client, worldId, ownerUserId, avoidSettlementId)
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
  orderKind: 'march',
  returnSettlementId: string | null,
) {
  const slowest = Object.entries(selected).reduce((highest, [kind, count]) => {
    if (!count || !isTroopKind(kind)) return highest
    return Math.max(highest, troops[kind].travelMinutes)
  }, 0)
  if (slowest === 0) throw new Error('This unit has no troops')
  const distance = hexDistance(destination, origin)
  const minutes = Math.max(1, Math.ceil(distance * slowest / worldSpeed))
  await departUnit(
    client,
    unitId,
    returning,
    origin.id,
    destination.id,
    origin.x,
    origin.y,
    destination.x,
    destination.y,
    distance,
    slowest,
    minutes,
    orderKind,
    returnSettlementId,
  )
}

async function settle(client: PoolClient, worldId: string, worldSpeed: number) {
  await arriveTravellers(client, worldId, worldSpeed)
  await drainSupply(client, worldId, worldSpeed)
}

async function arriveTravellers(client: PoolClient, worldId: string, worldSpeed: number) {
  const rows = await dueArrivals(client, worldId)
  const troopRows = await troopsFor(client, rows.rows.map((row) => row.id))
  for (const unit of rows.rows) {
    const upkeepPerHour = troopFoodUpkeep(troopRows.get(unit.id) ?? {}) * worldSpeed
    const hours = Math.max(0, (unit.arrives_at.getTime() - unit.supply_updated_at.getTime()) / 3600000)
    const supply = Math.max(0, unit.food_supply - Math.floor(hours * upkeepPerHour))
    await stationArrived(client, unit.id, unit.destination_settlement_id, supply)
  }
}

async function drainSupply(client: PoolClient, worldId: string, worldSpeed: number) {
  const now = await serverNow(client)
  const rows = await unhousedUnits(client, worldId)
  const troopRows = await troopsFor(client, rows.rows.map((row) => row.id))

  for (const unit of rows.rows) {
    const upkeepPerHour = troopFoodUpkeep(troopRows.get(unit.id) ?? {}) * worldSpeed
    const hours = Math.max(0, (now.getTime() - unit.supply_updated_at.getTime()) / 3600000)
    const supply = Math.max(0, unit.food_supply - Math.floor(hours * upkeepPerHour))
    if (supply === unit.food_supply) continue
    await writeSupply(client, unit.id, supply, now)
  }
}
