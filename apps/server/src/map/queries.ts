import type { PoolClient } from 'pg'
import { db } from '../db.js'

// Deletes settlements with no owner, and the rows that point at them.
export async function deleteNeutrals(client: PoolClient, worldId: string) {
  const neutrals = await client.query<{ id: string }>(
    `SELECT id FROM settlements WHERE world_id = $1 AND owner_user_id IS NULL`,
    [worldId],
  )
  const ids = neutrals.rows.map((row) => row.id)
  if (ids.length === 0) return

  await client.query(
    `DELETE FROM unit_troops
     WHERE unit_id IN (
       SELECT id FROM units
       WHERE world_id = $1
         AND (
           stationed_settlement_id = ANY($2::uuid[])
           OR origin_settlement_id = ANY($2::uuid[])
           OR destination_settlement_id = ANY($2::uuid[])
           OR return_settlement_id = ANY($2::uuid[])
         )
     )`,
    [worldId, ids],
  )
  await client.query(
    `DELETE FROM units
     WHERE world_id = $1
       AND (
         stationed_settlement_id = ANY($2::uuid[])
         OR origin_settlement_id = ANY($2::uuid[])
         OR destination_settlement_id = ANY($2::uuid[])
         OR return_settlement_id = ANY($2::uuid[])
       )`,
    [worldId, ids],
  )
  await client.query('DELETE FROM garrison WHERE settlement_id = ANY($1::uuid[])', [ids])
  await client.query('DELETE FROM buildings WHERE settlement_id = ANY($1::uuid[])', [ids])
  await client.query('DELETE FROM settlement_resources WHERE settlement_id = ANY($1::uuid[])', [ids])
  await client.query('DELETE FROM construction_projects WHERE settlement_id = ANY($1::uuid[])', [ids])
  await client.query('DELETE FROM recruitment_orders WHERE settlement_id = ANY($1::uuid[])', [ids])
  await client.query('DELETE FROM settlements WHERE id = ANY($1::uuid[])', [ids])
}

// Locks owned settlements in the order they were created.
export async function ownedSettlements(client: PoolClient, worldId: string) {
  return client.query<{ id: string }>(
    `SELECT id
     FROM settlements
     WHERE world_id = $1
       AND owner_user_id IS NOT NULL
     ORDER BY created_at
     FOR UPDATE`,
    [worldId],
  )
}

// Clears hex coordinates so they can be assigned again.
export async function clearCoordinates(client: PoolClient, worldId: string) {
  await client.query(
    'UPDATE settlements SET x = NULL, y = NULL WHERE world_id = $1 AND owner_user_id IS NOT NULL',
    [worldId],
  )
}

// Writes one settlement's axial coordinates.
export async function setCoordinates(client: PoolClient, settlementId: string, x: number, y: number) {
  await client.query(
    'UPDATE settlements SET x = $1, y = $2 WHERE id = $3',
    [x, y, settlementId],
  )
}

// Owned settlements that already have coordinates.
export async function mapRows(worldId: string) {
  return db.query<{
    id: string
    name: string
    x: number
    y: number
    owner_user_id: string
  }>(
    `SELECT id, name, x, y, owner_user_id
     FROM settlements
     WHERE world_id = $1
       AND owner_user_id IS NOT NULL
       AND x IS NOT NULL
       AND y IS NOT NULL
     ORDER BY created_at`,
    [worldId],
  )
}
