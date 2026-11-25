import type { Settlement, VillagerAssignments } from '@game/contracts'
import { db } from './db.js'
import { getWorldConfig, parseWorldConfig } from './worlds.js'

export async function ensureSettlement(worldId: string, userId: string) {
  // Take one connection from the pool so every query below uses the same transaction.
  const client = await db.connect()

  try {
    await client.query('BEGIN')

    // A player gets one settlement per world. If this row exists, there is nothing to create.
    const existing = await client.query(
      `SELECT id FROM settlements
       WHERE world_id = $1 AND owner_user_id = $2`,
      [worldId, userId],
    )

    if (existing.rows.length === 0) {
      // The world's config is JSON. `unknown` means its shape is not trusted until parseWorldConfig checks it.
      const world = await client.query<{ config: unknown }>(
        'SELECT config FROM worlds WHERE id = $1',
        [worldId],
      )
      if (world.rows.length === 0) {
        throw new Error('World not found')
      }
      const config = parseWorldConfig(world.rows[0].config)

      // gold_reserve comes from this world's snapshot, so a later config change does not alter it.
      const created = await client.query<{ id: string }>(
        `INSERT INTO settlements (world_id, owner_user_id, name, gold_reserve)
         VALUES ($1, $2, 'Starting Settlement', $3)
         RETURNING id`,
        [worldId, userId, config.goldReserve],
      )

      // The resource row has to be created in this same transaction, or the settlement would exist with nothing to read.
      await client.query(
        `INSERT INTO settlement_resources
           (settlement_id, food, wood, stone, iron, gold)
         VALUES ($1, 1500, 1500, 1000, 800, 0)`,
        [created.rows[0].id],
      )
    }

    // Both inserts are saved together. If either failed, execution jumps to ROLLBACK.
    await client.query('COMMIT')
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    // Return the connection whether the transaction committed or rolled back.
    client.release()
  }
}

export async function listSettlements(worldId: string, userId: string) {
  // Rates come from this world's saved config, so a code change does not change a running world.
  const config = await getWorldConfig(worldId)
  const production = config.productionPerVillagerPerHour

  // Apply production since food_updated_at, then store the new balances. Reading is what makes resources catch up.
  await db.query(
    `WITH accrual AS (
       -- elapsed_hours is the gap since the last save. mined_gold cannot pass the remaining reserve.
       SELECT
         settlements.id AS settlement_id,
         EXTRACT(EPOCH FROM (now() - settlement_resources.food_updated_at)) / 3600 AS elapsed_hours,
         GREATEST(0, LEAST(
           settlements.gold_reserve,
           CAST(FLOOR(
             settlements.gold_villagers * $6
             * EXTRACT(EPOCH FROM (now() - settlement_resources.food_updated_at)) / 3600
           ) AS integer)
         )) AS mined_gold
       FROM settlement_resources
       JOIN settlements ON settlements.id = settlement_resources.settlement_id
       WHERE settlements.world_id = $7
         AND settlements.owner_user_id = $8
     ),
     updated_resources AS (
       -- Food stops at the granary. Wood, stone, and iron stop at the warehouse. Stored gold does not.
       UPDATE settlement_resources
       SET
         food = LEAST(
           settlements.granary_capacity,
           GREATEST(0, settlement_resources.food + CAST(FLOOR(
             (settlements.food_villagers * $1 - settlements.villagers * $2)
             * accrual.elapsed_hours
           ) AS integer))
         ),
         wood = LEAST(
           settlements.warehouse_capacity,
           settlement_resources.wood + CAST(FLOOR(
             settlements.wood_villagers * $3 * accrual.elapsed_hours
           ) AS integer)
         ),
         stone = LEAST(
           settlements.warehouse_capacity,
           settlement_resources.stone + CAST(FLOOR(
             settlements.stone_villagers * $4 * accrual.elapsed_hours
           ) AS integer)
         ),
         iron = LEAST(
           settlements.warehouse_capacity,
           settlement_resources.iron + CAST(FLOOR(
             settlements.iron_villagers * $5 * accrual.elapsed_hours
           ) AS integer)
         ),
         gold = settlement_resources.gold + accrual.mined_gold,
         food_updated_at = now()
       FROM accrual
       JOIN settlements ON settlements.id = accrual.settlement_id
       WHERE settlement_resources.settlement_id = accrual.settlement_id
     )
     -- The gold added above is removed from the unmined reserve in the same statement.
     UPDATE settlements
     SET gold_reserve = settlements.gold_reserve - accrual.mined_gold
     FROM accrual
     WHERE settlements.id = accrual.settlement_id`,
    [
      production.food,
      config.foodUpkeepPerVillagerPerHour,
      production.wood,
      production.stone,
      production.iron,
      production.gold,
      worldId,
      userId,
    ],
  )

  // Read the balances just saved. free villagers are calculated here and are not a database column.
  const result = await db.query<Omit<Settlement, 'foodPerHour'>>(
    `SELECT
       settlements.id,
       settlements.name,
       json_build_object(
         'total', settlements.villagers,
         'free', settlements.villagers
           - settlements.food_villagers
           - settlements.wood_villagers
           - settlements.stone_villagers
           - settlements.iron_villagers
           - settlements.gold_villagers,
         'food', settlements.food_villagers,
         'wood', settlements.wood_villagers,
         'stone', settlements.stone_villagers,
         'iron', settlements.iron_villagers,
         'gold', settlements.gold_villagers
       ) AS villagers,
       settlements.granary_capacity AS "granaryCapacity",
       settlements.warehouse_capacity AS "warehouseCapacity",
       settlements.gold_reserve AS "goldReserve",
       settlement_resources.food,
       settlement_resources.wood,
       settlement_resources.stone,
       settlement_resources.iron,
       settlement_resources.gold
     FROM settlements
     JOIN settlement_resources
       ON settlement_resources.settlement_id = settlements.id
     WHERE settlements.world_id = $1
       AND settlements.owner_user_id = $2
     ORDER BY settlements.created_at`,
    [worldId, userId],
  )

  // foodPerHour is the current rate for the page. It is not stored, because it changes when villagers move.
  return result.rows.map((settlement) => ({
    ...settlement,
    foodPerHour:
      settlement.villagers.food * production.food
      - settlement.villagers.total * config.foodUpkeepPerVillagerPerHour,
  }))
}

export async function assignVillagers(
  worldId: string,
  userId: string,
  settlementId: string,
  assignments: VillagerAssignments,
) {
  const values = Object.values(assignments)
  if (values.some((value) => !Number.isInteger(value) || value < 0)) {
    throw new Error('Villager assignments must be whole numbers')
  }

  await listSettlements(worldId, userId)

  const updated = await db.query(
    `UPDATE settlements
     SET food_villagers = $1,
         wood_villagers = $2,
         stone_villagers = $3,
         iron_villagers = $4,
         gold_villagers = $5
     WHERE id = $6
       AND world_id = $7
       AND owner_user_id = $8`,
    [
      assignments.food,
      assignments.wood,
      assignments.stone,
      assignments.iron,
      assignments.gold,
      settlementId,
      worldId,
      userId,
    ],
  )

  if (updated.rowCount === 0) {
    throw new Error('Settlement not found')
  }
}
