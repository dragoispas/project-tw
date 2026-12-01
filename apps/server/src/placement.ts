import type { PoolClient } from 'pg'
import type { MapSettlement } from '@game/contracts'
import { db } from './db.js'

type Hex = { x: number, y: number }

export function hexDistance(a: Hex, b: Hex) {
  const dq = a.x - b.x
  const dr = a.y - b.y
  return (Math.abs(dq) + Math.abs(dr) + Math.abs(dq + dr)) / 2
}

function nextHex(placed: Hex[]) {
  for (let radius = 0; radius < 1000; radius += 1) {
    for (let x = -radius; x <= radius; x += 1) {
      const rMin = Math.max(-radius, -x - radius)
      const rMax = Math.min(radius, -x + radius)
      for (let y = rMin; y <= rMax; y += 1) {
        const spot = { x, y }
        if (hexDistance(spot, { x: 0, y: 0 }) !== radius) continue
        if (placed.every((point) => hexDistance(spot, point) >= 2)) return spot
      }
    }
  }
  throw new Error('No room for a settlement')
}

async function deleteNeutrals(client: PoolClient, worldId: string) {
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

export async function placeSettlements(client: PoolClient, worldId: string) {
  await deleteNeutrals(client, worldId)

  const players = await client.query<{ id: string }>(
    `SELECT id
     FROM settlements
     WHERE world_id = $1
       AND owner_user_id IS NOT NULL
     ORDER BY created_at
     FOR UPDATE`,
    [worldId],
  )

  await client.query(
    'UPDATE settlements SET x = NULL, y = NULL WHERE world_id = $1 AND owner_user_id IS NOT NULL',
    [worldId],
  )

  const placed: Hex[] = []
  for (const player of players.rows) {
    const spot = nextHex(placed)
    await client.query(
      'UPDATE settlements SET x = $1, y = $2 WHERE id = $3',
      [spot.x, spot.y, player.id],
    )
    placed.push(spot)
  }
}

export async function listMap(worldId: string, userId: string) {
  const result = await db.query<{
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

  const mine = result.rows.find((settlement) => settlement.owner_user_id === userId)

  return result.rows.map((settlement): MapSettlement => ({
    id: settlement.id,
    name: settlement.name,
    x: settlement.x,
    y: settlement.y,
    ownerUserId: settlement.owner_user_id,
    distance: mine ? hexDistance(settlement, mine) : 0,
  }))
}
