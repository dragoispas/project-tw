import { databaseBuildingKind } from '../buildings/catalog.js'
import { recruitmentSpeed } from '../buildings/helpers.js'
import { withTransaction } from '../db.js'
import { isTroopKind, troop } from '../troops/helpers.js'
import {
  activeOrders,
  applyRecruitment,
  buildingLevel,
  insertOrder,
  lockOwnedSettlement,
  lockResources,
  openOrders,
  spendResources,
} from './queries.js'
import type { TrainingOrder } from './types.js'

export async function advanceRecruitment(
  worldId: string,
  userId: string,
  productionSpeed: number,
) {
  await withTransaction(async (client) => {
    const orders = await openOrders(client, worldId, userId)

    const queues = new Map<string, TrainingOrder[]>()
    for (const order of orders.rows) {
      const key = `${order.settlement_id}:${order.building}`
      const queue = queues.get(key) ?? []
      queue.push(order)
      queues.set(key, queue)
    }

    const changed: { id: string, status: 'training' | 'completed', elapsed: number }[] = []
    const trained = new Map<string, { worldId: string, settlementId: string, kind: string, count: number }>()

    for (const queue of queues.values()) {
      const trainingIndex = queue.findIndex((order) => order.status === 'training')
      const start = trainingIndex === -1 ? 0 : trainingIndex
      let carry = Number(queue[start].elapsed_minutes)
      if (queue[start].status === 'training') {
        carry += Number(queue[start].elapsed_since) * productionSpeed
      }

      // Spend this building's minutes in order. Finished orders join the garrison. The one that does not fit stays training, and the rest wait.
      for (let i = start; i < queue.length; i += 1) {
        const order = queue[i]
        const required = Number(order.required_minutes)
        if (carry < required) {
          changed.push({ id: order.id, status: 'training', elapsed: carry })
          break
        }

        carry -= required
        const key = `${order.settlement_id}:${order.kind}`
        const troop = trained.get(key) ?? { worldId: order.world_id, settlementId: order.settlement_id, kind: order.kind, count: 0 }
        troop.count += 1
        trained.set(key, troop)
        changed.push({ id: order.id, status: 'completed', elapsed: required })
      }
    }

    await applyRecruitment(client, changed, [...trained.values()])
  })
}

export async function startRecruitment(
  worldId: string,
  userId: string,
  settlementId: string,
  kind: string,
) {
  if (!isTroopKind(kind)) {
    throw new Error('Unknown troop')
  }

  const unit = troop(kind)
  await withTransaction(async (client) => {
    const settlement = await lockOwnedSettlement(client, settlementId, worldId, userId)
    if (settlement.rows.length === 0) {
      throw new Error('Settlement not found')
    }

    const building = await buildingLevel(client, settlementId, databaseBuildingKind[unit.building])
    const level = building.rows[0]?.level ?? 0
    const speed = recruitmentSpeed(unit.building, level)
    if (speed <= 0) {
      throw new Error('That building has not been built')
    }

    const resources = await lockResources(client, settlementId)
    const stored = resources.rows[0]
    if (
      !stored
      || stored.food < unit.food
      || stored.wood < unit.wood
      || stored.stone < unit.stone
      || stored.iron < unit.iron
    ) {
      throw new Error(
        `Not enough resources. This costs ${unit.food} food, ${unit.wood} wood, ${unit.stone} stone, and ${unit.iron} iron`,
      )
    }

    await spendResources(client, settlementId, unit.food, unit.wood, unit.stone, unit.iron)

    const active = await activeOrders(client, settlementId, unit.building)
    const status = active.rows.length === 0 ? 'training' : 'queued'

    // The building speed is fixed when the troop is queued. World test speed applies while it trains.
    const requiredMinutes = unit.trainingMinutes / (speed / 100)
    await insertOrder(client, worldId, settlementId, unit.building, kind, status, requiredMinutes)
  })
}
