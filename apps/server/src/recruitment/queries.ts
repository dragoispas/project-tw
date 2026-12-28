import type { PoolClient } from 'pg'
import type { TrainingOrder } from './types.js'

// Locks this player's training and queued orders, oldest first.
export async function openOrders(client: PoolClient, worldId: string, userId: string) {
  return client.query<TrainingOrder>(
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
}

// Writes every order the walk changed, then adds all finished troops in one insert.
export async function applyRecruitment(
  client: PoolClient,
  changed: { id: string, status: 'training' | 'completed', elapsed: number }[],
  trained: { worldId: string, settlementId: string, kind: string, count: number }[],
) {
  if (changed.length > 0) {
    await client.query(
      `UPDATE recruitment_orders AS orders
       SET status = changes.status,
           elapsed_minutes = changes.elapsed,
           last_progress_at = now()
       FROM unnest($1::uuid[], $2::text[], $3::numeric[]) AS changes(id, status, elapsed)
       WHERE orders.id = changes.id`,
      [changed.map((order) => order.id), changed.map((order) => order.status), changed.map((order) => order.elapsed)],
    )
  }

  if (trained.length > 0) {
    await client.query(
      `INSERT INTO garrison (world_id, settlement_id, kind, count)
       SELECT * FROM unnest($1::uuid[], $2::uuid[], $3::text[], $4::int[])
       ON CONFLICT (settlement_id, kind)
       DO UPDATE SET count = garrison.count + EXCLUDED.count`,
      [
        trained.map((troop) => troop.worldId),
        trained.map((troop) => troop.settlementId),
        trained.map((troop) => troop.kind),
        trained.map((troop) => troop.count),
      ],
    )
  }
}

// Locks a settlement this player owns.
export async function lockOwnedSettlement(client: PoolClient, settlementId: string, worldId: string, userId: string) {
  return client.query(
    `SELECT id
     FROM settlements
     WHERE id = $1
       AND world_id = $2
       AND owner_user_id = $3
     FOR UPDATE`,
    [settlementId, worldId, userId],
  )
}

// The level of the building that trains this troop.
export async function buildingLevel(client: PoolClient, settlementId: string, kind: string) {
  return client.query<{ level: number }>(
    `SELECT level
     FROM buildings
     WHERE settlement_id = $1
       AND kind = $2`,
    [settlementId, kind],
  )
}

// Locks the settlement's food, wood, stone, and iron.
export async function lockResources(client: PoolClient, settlementId: string) {
  return client.query<{
    food: number
    wood: number
    stone: number
    iron: number
  }>(
    `SELECT food, wood, stone, iron
     FROM settlement_resources
     WHERE settlement_id = $1
     FOR UPDATE`,
    [settlementId],
  )
}

// Subtracts the troop's recruitment cost.
export async function spendResources(
  client: PoolClient,
  settlementId: string,
  food: number,
  wood: number,
  stone: number,
  iron: number,
) {
  await client.query(
    `UPDATE settlement_resources
     SET food = food - $1,
         wood = wood - $2,
         stone = stone - $3,
         iron = iron - $4
     WHERE settlement_id = $5`,
    [food, wood, stone, iron, settlementId],
  )
}

// Orders already training or queued at this building.
export async function activeOrders(client: PoolClient, settlementId: string, building: string) {
  return client.query(
    `SELECT id
     FROM recruitment_orders
     WHERE settlement_id = $1
       AND building = $2
       AND status IN ('training', 'queued')`,
    [settlementId, building],
  )
}

// Queues a troop with the training time decided now.
export async function insertOrder(
  client: PoolClient,
  worldId: string,
  settlementId: string,
  building: string,
  kind: string,
  status: string,
  requiredMinutes: number,
) {
  await client.query(
    `INSERT INTO recruitment_orders (
       world_id, settlement_id, building, kind, status, required_minutes
     )
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [worldId, settlementId, building, kind, status, requiredMinutes],
  )
}
