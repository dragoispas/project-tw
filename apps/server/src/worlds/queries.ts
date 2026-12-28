import type { World } from '@game/contracts'
import { db } from '../db.js'

// Every world, oldest first.
export async function listWorlds() {
  const result = await db.query<World>(
    'SELECT id, name FROM worlds ORDER BY created_at',
  )

  return result.rows
}

// The raw config JSON for one world.
export async function readWorldConfig(worldId: string) {
  return db.query<{ config: unknown }>(
    'SELECT config FROM worlds WHERE id = $1',
    [worldId],
  )
}

// Sets this world's production and construction speed to the same number.
export async function updateTestSpeed(worldId: string, speed: number) {
  return db.query(
    `UPDATE worlds
     SET config = jsonb_set(
       jsonb_set(config, '{constructionSpeed}', to_jsonb($1::int), true),
       '{productionSpeed}',
       to_jsonb($1::int),
       true
     )
     WHERE id = $2`,
    [speed, worldId],
  )
}
