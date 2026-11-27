import { databaseBuildingKind, recruitmentSpeed } from './buildings.js'
import { db } from './db.js'
import { isTroopKind, troop } from './troops.js'

type TrainingOrder = {
  id: string
  world_id: string
  settlement_id: string
  building: string
  kind: string
  status: string
  required_minutes: string
  elapsed_minutes: string
  elapsed_since: string
}

export async function advanceRecruitment(
  worldId: string,
  userId: string,
  productionSpeed: number,
) {
  const client = await db.connect()

  try {
    await client.query('BEGIN')

    const orders = await client.query<TrainingOrder>(
      `SELECT
         recruitment_orders.id,
         recruitment_orders.world_id,
         recruitment_orders.settlement_id,
         recruitment_orders.building,
         recruitment_orders.kind,
         recruitment_orders.status,
         recruitment_orders.required_minutes,
         recruitment_orders.elapsed_minutes,
         GREATEST(0, EXTRACT(EPOCH FROM (now() - recruitment_orders.last_progress_at)) / 60) AS elapsed_since
       FROM recruitment_orders
       JOIN settlements ON settlements.id = recruitment_orders.settlement_id
       WHERE settlements.world_id = $1
         AND settlements.owner_user_id = $2
         AND recruitment_orders.status IN ('training', 'queued')
       ORDER BY recruitment_orders.created_at
       FOR UPDATE OF recruitment_orders`,
      [worldId, userId],
    )

    const queues = new Map<string, TrainingOrder[]>()
    for (const order of orders.rows) {
      const key = `${order.settlement_id}:${order.building}`
      const queue = queues.get(key) ?? []
      queue.push(order)
      queues.set(key, queue)
    }

    for (const queue of queues.values()) {
      const trainingIndex = queue.findIndex((order) => order.status === 'training')
      const start = trainingIndex === -1 ? 0 : trainingIndex
      let carry = Number(queue[start].elapsed_minutes)
      if (queue[start].status === 'training') {
        carry += Number(queue[start].elapsed_since) * productionSpeed
      }

      for (let index = start; index < queue.length; index += 1) {
        const order = queue[index]
        const required = Number(order.required_minutes)
        if (carry < required) {
          await client.query(
            `UPDATE recruitment_orders
             SET status = 'training',
                 elapsed_minutes = $2,
                 last_progress_at = now()
             WHERE id = $1`,
            [order.id, carry],
          )
          break
        }

        carry -= required
        await client.query(
          `INSERT INTO garrison (world_id, settlement_id, kind, count)
           VALUES ($1, $2, $3, 1)
           ON CONFLICT (settlement_id, kind)
           DO UPDATE SET count = garrison.count + 1`,
          [order.world_id, order.settlement_id, order.kind],
        )
        await client.query(
          `UPDATE recruitment_orders
           SET status = 'completed',
               elapsed_minutes = required_minutes,
               last_progress_at = now()
           WHERE id = $1`,
          [order.id],
        )
      }
    }

    await client.query('COMMIT')
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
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
  const client = await db.connect()

  try {
    await client.query('BEGIN')

    const settlement = await client.query(
      `SELECT id
       FROM settlements
       WHERE id = $1
         AND world_id = $2
         AND owner_user_id = $3
       FOR UPDATE`,
      [settlementId, worldId, userId],
    )
    if (settlement.rows.length === 0) {
      throw new Error('Settlement not found')
    }

    const building = await client.query<{ level: number }>(
      `SELECT level
       FROM buildings
       WHERE settlement_id = $1
         AND kind = $2`,
      [settlementId, databaseBuildingKind[unit.building]],
    )
    const level = building.rows[0]?.level ?? 0
    const speed = recruitmentSpeed(unit.building, level)
    if (speed <= 0) {
      throw new Error('That building has not been built')
    }

    const resources = await client.query<{
      food: number
      wood: number
      stone: number
      iron: number
      gold: number
    }>(
      `SELECT food, wood, stone, iron, gold
       FROM settlement_resources
       WHERE settlement_id = $1
       FOR UPDATE`,
      [settlementId],
    )
    const stored = resources.rows[0]
    if (
      !stored
      || stored.food < unit.food
      || stored.wood < unit.wood
      || stored.stone < unit.stone
      || stored.iron < unit.iron
      || stored.gold < unit.gold
    ) {
      throw new Error(
        `Not enough resources. This costs ${unit.food} food, ${unit.wood} wood, ${unit.stone} stone, ${unit.iron} iron, and ${unit.gold} gold`,
      )
    }

    await client.query(
      `UPDATE settlement_resources
       SET food = food - $1,
           wood = wood - $2,
           stone = stone - $3,
           iron = iron - $4,
           gold = gold - $5
       WHERE settlement_id = $6`,
      [unit.food, unit.wood, unit.stone, unit.iron, unit.gold, settlementId],
    )

    const active = await client.query(
      `SELECT id
       FROM recruitment_orders
       WHERE settlement_id = $1
         AND building = $2
         AND status IN ('training', 'queued')`,
      [settlementId, unit.building],
    )
    const status = active.rows.length === 0 ? 'training' : 'queued'

    // The building speed is fixed when the troop is queued. World test speed applies while it trains.
    const requiredMinutes = unit.trainingMinutes / (speed / 100)
    await client.query(
      `INSERT INTO recruitment_orders (
         world_id, settlement_id, building, kind, status, required_minutes
       )
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [worldId, settlementId, unit.building, kind, status, requiredMinutes],
    )

    await client.query('COMMIT')
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}
