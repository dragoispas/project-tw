import type { PoolClient } from 'pg'
import type { ActiveProject } from './types.js'

// Locks projects that are currently building.
export async function buildingProjects(client: PoolClient, worldId: string, userId: string) {
  return client.query<ActiveProject>(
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
}

// Writes the finished building level.
export async function setBuildingLevel(
  client: PoolClient,
  worldId: string,
  settlementId: string,
  kind: string,
  level: number,
) {
  await client.query(
    `INSERT INTO buildings (world_id, settlement_id, kind, level)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (settlement_id, kind)
     DO UPDATE SET level = EXCLUDED.level`,
    [worldId, settlementId, kind, level],
  )
}

// Marks a project finished and frees its workers.
export async function completeProject(client: PoolClient, projectId: string) {
  await client.query(
    `UPDATE construction_projects
     SET status = 'completed',
         assigned_workers = 0,
         completed_worker_hours = required_worker_hours,
         last_progress_at = now()
     WHERE id = $1`,
    [projectId],
  )
}

// Saves worker-hours completed so far.
export async function saveProjectProgress(client: PoolClient, projectId: string, completed: number) {
  await client.query(
    `UPDATE construction_projects
     SET completed_worker_hours = $2,
         last_progress_at = now()
     WHERE id = $1`,
    [projectId, completed],
  )
}

// Locks the player's settlements and their headquarters level.
export async function headquartersRows(client: PoolClient, worldId: string, userId: string) {
  return client.query<{ id: string, villagers: number, level: number }>(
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

// The current level of one building, if it exists.
export async function buildingLevel(client: PoolClient, settlementId: string, kind: string) {
  return client.query<{ level: number }>(
    `SELECT level
     FROM buildings
     WHERE settlement_id = $1
       AND kind = $2`,
    [settlementId, kind],
  )
}

// Locks the settlement's wood, stone, and iron.
export async function lockResources(client: PoolClient, settlementId: string) {
  return client.query<{ wood: number, stone: number, iron: number }>(
    `SELECT wood, stone, iron
     FROM settlement_resources
     WHERE settlement_id = $1
     FOR UPDATE`,
    [settlementId],
  )
}

// Subtracts the upgrade cost.
export async function spendResources(
  client: PoolClient,
  settlementId: string,
  wood: number,
  stone: number,
  iron: number,
) {
  await client.query(
    `UPDATE settlement_resources
     SET wood = wood - $1,
         stone = stone - $2,
         iron = iron - $3
     WHERE settlement_id = $4`,
    [wood, stone, iron, settlementId],
  )
}

// Starts a paused project with its cost and worker-hours.
export async function insertProject(
  client: PoolClient,
  worldId: string,
  settlementId: string,
  kind: string,
  targetLevel: number,
  wood: number,
  stone: number,
  iron: number,
  workerHours: number,
) {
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
    [worldId, settlementId, kind, targetLevel, wood, stone, iron, workerHours],
  )
}

// Locks a building or paused project this player owns.
export async function lockActiveProject(client: PoolClient, projectId: string, settlementId: string, worldId: string, userId: string) {
  return client.query(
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
}

// Sets the project's workers and whether it is building or paused.
export async function saveWorkers(client: PoolClient, projectId: string, assignedWorkers: number) {
  await client.query(
    `UPDATE construction_projects
     SET assigned_workers = $1,
         status = CASE WHEN $1 > 0 THEN 'building' ELSE 'paused' END,
         last_progress_at = now()
     WHERE id = $2`,
    [assignedWorkers, projectId],
  )
}

// Locks an active project and returns what it cost.
export async function lockProjectCost(client: PoolClient, projectId: string, settlementId: string, worldId: string, userId: string) {
  return client.query<{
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
}

// Returns wood, stone, and iron, without passing the warehouse cap.
export async function refundResources(
  client: PoolClient,
  settlementId: string,
  wood: number,
  stone: number,
  iron: number,
  cap: number,
) {
  await client.query(
    `UPDATE settlement_resources
     SET wood = LEAST(wood + $1, $4),
         stone = LEAST(stone + $2, $4),
         iron = LEAST(iron + $3, $4)
     WHERE settlement_id = $5`,
    [wood, stone, iron, cap, settlementId],
  )
}

// Marks the project cancelled and frees its workers.
export async function cancelProject(client: PoolClient, projectId: string) {
  await client.query(
    `UPDATE construction_projects
     SET status = 'cancelled',
         assigned_workers = 0
     WHERE id = $1`,
    [projectId],
  )
}
