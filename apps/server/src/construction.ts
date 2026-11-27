import { db } from './db.js'
import {
  constructionRefund,
  databaseBuildingKind,
  isBuildingKind,
  levelCap,
  levelCost,
  storageCapacity,
  villagersAtHeadquarters,
} from './buildings.js'

type ActiveProject = {
  id: string
  world_id: string
  settlement_id: string
  kind: string
  target_level: number
  required_worker_hours: number
  completed_worker_hours: string
  assigned_workers: number
  elapsed_hours: string
}

export async function advanceConstruction(
  worldId: string,
  userId: string,
  constructionSpeed: number,
) {
  const client = await db.connect()

  try {
    await client.query('BEGIN')

    // Lock the active projects so two reads cannot finish the same building.
    const projects = await client.query<ActiveProject>(
      `SELECT
         construction_projects.id,
         construction_projects.world_id,
         construction_projects.settlement_id,
         construction_projects.kind,
         construction_projects.target_level,
         construction_projects.required_worker_hours,
         construction_projects.completed_worker_hours,
         construction_projects.assigned_workers,
         GREATEST(0, EXTRACT(EPOCH FROM (now() - construction_projects.last_progress_at)) / 3600) AS elapsed_hours
       FROM construction_projects
       JOIN settlements ON settlements.id = construction_projects.settlement_id
       WHERE settlements.world_id = $1
         AND settlements.owner_user_id = $2
         AND construction_projects.status = 'building'
       FOR UPDATE OF construction_projects`,
      [worldId, userId],
    )

    for (const project of projects.rows) {
      const completed = Number(project.completed_worker_hours)
        + project.assigned_workers * Number(project.elapsed_hours) * constructionSpeed

      if (completed >= project.required_worker_hours) {
        // The level changes only when the worker-hours are finished.
        await client.query(
          `INSERT INTO buildings (world_id, settlement_id, kind, level)
           VALUES ($1, $2, $3, $4)
           ON CONFLICT (settlement_id, kind)
           DO UPDATE SET level = EXCLUDED.level`,
          [project.world_id, project.settlement_id, project.kind, project.target_level],
        )
        await client.query(
          `UPDATE construction_projects
           SET status = 'completed',
               assigned_workers = 0,
               completed_worker_hours = required_worker_hours,
               last_progress_at = now()
           WHERE id = $1`,
          [project.id],
        )
      } else {
        await client.query(
          `UPDATE construction_projects
           SET completed_worker_hours = $2,
               last_progress_at = now()
           WHERE id = $1`,
          [project.id, completed],
        )
      }
    }

    const owned = await client.query<{ id: string, villagers: number, level: number }>(
      `SELECT settlements.id, settlements.villagers, COALESCE(buildings.level, 1) AS level
       FROM settlements
       LEFT JOIN buildings
         ON buildings.settlement_id = settlements.id
        AND buildings.kind = 'headquarters'
       WHERE settlements.world_id = $1
         AND settlements.owner_user_id = $2
       FOR UPDATE OF settlements`,
      [worldId, userId],
    )
    for (const settlement of owned.rows) {
      const granted = villagersAtHeadquarters(settlement.level)
      if (settlement.villagers < granted) {
        await client.query(
          'UPDATE settlements SET villagers = $2 WHERE id = $1',
          [settlement.id, granted],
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

export async function startConstruction(
  worldId: string,
  userId: string,
  settlementId: string,
  kind: string,
) {
  if (!isBuildingKind(kind)) {
    throw new Error('Unknown building')
  }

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

    const databaseKind = databaseBuildingKind[kind]
    const current = await client.query<{ level: number }>(
      `SELECT level
       FROM buildings
       WHERE settlement_id = $1
         AND kind = $2`,
      [settlementId, databaseKind],
    )
    const targetLevel = (current.rows[0]?.level ?? 0) + 1
    if (targetLevel > levelCap(kind)) {
      throw new Error('That building is already at its highest level')
    }

    const cost = levelCost(kind, targetLevel)
    const resources = await client.query<{ wood: number, stone: number, iron: number }>(
      `SELECT wood, stone, iron
       FROM settlement_resources
       WHERE settlement_id = $1
       FOR UPDATE`,
      [settlementId],
    )
    const stored = resources.rows[0]
    if (!stored || stored.wood < cost.wood || stored.stone < cost.stone || stored.iron < cost.iron) {
      throw new Error(
        `Not enough resources. This costs ${cost.wood} wood, ${cost.stone} stone, and ${cost.iron} iron`,
      )
    }

    await client.query(
      `UPDATE settlement_resources
       SET wood = wood - $1,
           stone = stone - $2,
           iron = iron - $3
       WHERE settlement_id = $4`,
      [cost.wood, cost.stone, cost.iron, settlementId],
    )

    // Zero workers pauses the project. Other projects keep their own workers.
    await client.query(
      `INSERT INTO construction_projects (
         world_id,
         settlement_id,
         kind,
         target_level,
         status,
         wood_cost,
         stone_cost,
         iron_cost,
         required_worker_hours
       )
       VALUES ($1, $2, $3, $4, 'paused', $5, $6, $7, $8)`,
      [
        worldId,
        settlementId,
        databaseKind,
        targetLevel,
        cost.wood,
        cost.stone,
        cost.iron,
        cost.workerHours,
      ],
    )

    await client.query('COMMIT')
  } catch (error) {
    await client.query('ROLLBACK')
    if (isUniqueViolation(error)) {
      throw new Error('That building is already under construction')
    }
    throw error
  } finally {
    client.release()
  }
}

export async function assignConstructionWorkers(
  worldId: string,
  userId: string,
  settlementId: string,
  projectId: string,
  assignedWorkers: number,
) {
  if (!Number.isInteger(assignedWorkers) || assignedWorkers < 0) {
    throw new Error('Construction workers must be a whole number')
  }

  const client = await db.connect()

  try {
    await client.query('BEGIN')

    const project = await client.query(
      `SELECT construction_projects.id
       FROM construction_projects
       JOIN settlements ON settlements.id = construction_projects.settlement_id
       WHERE construction_projects.id = $1
         AND construction_projects.settlement_id = $2
         AND settlements.world_id = $3
         AND settlements.owner_user_id = $4
         AND construction_projects.status IN ('building', 'paused')
       FOR UPDATE OF construction_projects`,
      [projectId, settlementId, worldId, userId],
    )
    if (project.rows.length === 0) {
      throw new Error('Construction project not found')
    }

    const population = await client.query<{ villagers: number, assigned: number }>(
      `SELECT
         villagers,
         food_villagers + wood_villagers + stone_villagers + iron_villagers + gold_villagers
           + COALESCE((
             SELECT SUM(assigned_workers)
             FROM construction_projects
             WHERE settlement_id = settlements.id
               AND id <> $2
               AND status IN ('building', 'paused')
           ), 0)::integer AS assigned
       FROM settlements
       WHERE id = $1`,
      [settlementId, projectId],
    )
    if (population.rows[0].assigned + assignedWorkers > population.rows[0].villagers) {
      throw new Error('Not enough free villagers')
    }

    await client.query(
      `UPDATE construction_projects
       SET assigned_workers = $1,
           status = CASE WHEN $1 > 0 THEN 'building' ELSE 'paused' END,
           last_progress_at = now()
       WHERE id = $2`,
      [assignedWorkers, projectId],
    )

    await client.query('COMMIT')
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}

export async function cancelConstruction(
  worldId: string,
  userId: string,
  settlementId: string,
  projectId: string,
) {
  const client = await db.connect()

  try {
    await client.query('BEGIN')

    const project = await client.query<{
      wood_cost: number
      stone_cost: number
      iron_cost: number
      completed_worker_hours: string
      required_worker_hours: number
    }>(
      `SELECT
         construction_projects.wood_cost,
         construction_projects.stone_cost,
         construction_projects.iron_cost,
         construction_projects.completed_worker_hours,
         construction_projects.required_worker_hours
       FROM construction_projects
       JOIN settlements ON settlements.id = construction_projects.settlement_id
       WHERE construction_projects.id = $1
         AND construction_projects.settlement_id = $2
         AND settlements.world_id = $3
         AND settlements.owner_user_id = $4
         AND construction_projects.status IN ('building', 'paused')
       FOR UPDATE OF construction_projects`,
      [projectId, settlementId, worldId, userId],
    )
    if (project.rows.length === 0) {
      throw new Error('That construction is no longer active')
    }

    const warehouse = await client.query<{ level: number }>(
      `SELECT level
       FROM buildings
       WHERE settlement_id = $1
         AND kind = 'warehouse'`,
      [settlementId],
    )
    const cap = storageCapacity('warehouse', warehouse.rows[0]?.level ?? 0)
    const refund = constructionRefund(
      project.rows[0].wood_cost,
      project.rows[0].stone_cost,
      project.rows[0].iron_cost,
      Number(project.rows[0].completed_worker_hours),
      project.rows[0].required_worker_hours,
    )

    await client.query(
      `UPDATE settlement_resources
       SET wood = LEAST(wood + $1, $4),
           stone = LEAST(stone + $2, $4),
           iron = LEAST(iron + $3, $4)
       WHERE settlement_id = $5`,
      [refund.wood, refund.stone, refund.iron, cap, settlementId],
    )
    await client.query(
      `UPDATE construction_projects
       SET status = 'cancelled',
           assigned_workers = 0
       WHERE id = $1`,
      [projectId],
    )

    await client.query('COMMIT')
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}

function isUniqueViolation(error: unknown) {
  return typeof error === 'object'
    && error !== null
    && 'code' in error
    && error.code === '23505'
}
