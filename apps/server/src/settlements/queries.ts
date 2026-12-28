import type { Pool, PoolClient } from 'pg'
import { minimumConstructionRefundPercent } from '../buildings/catalog.js'
import { levelCase } from '../buildings/helpers.js'
import { db } from '../db.js'
import { troopUpkeepCase } from '../troops/helpers.js'
import type { SettlementRow } from './types.js'

// The settlement this player already owns in the world, if any.
export async function findOwnedSettlement(client: PoolClient, worldId: string, userId: string) {
  return client.query(
    `SELECT id FROM settlements
     WHERE world_id = $1 AND owner_user_id = $2`,
    [worldId, userId],
  )
}

// The saved world config, checked before a new settlement is created.
export async function readWorldConfig(client: PoolClient, worldId: string) {
  return client.query<{ config: unknown }>(
    'SELECT config FROM worlds WHERE id = $1',
    [worldId],
  )
}

// Creates the player's starting settlement.
export async function insertSettlement(client: PoolClient, worldId: string, userId: string) {
  return client.query<{ id: string }>(
    `INSERT INTO settlements (world_id, owner_user_id, name)
     VALUES ($1, $2, 'Starting Settlement')
     RETURNING id`,
    [worldId, userId],
  )
}

// Creates the resource row the settlement is read from.
export async function insertStartingResources(client: PoolClient, settlementId: string) {
  await client.query(
    `INSERT INTO settlement_resources
       (settlement_id, food, wood, stone, iron)
     VALUES ($1, 1500, 1500, 1000, 800)`,
    [settlementId],
  )
}

// Inserts the seven level-1 buildings a new settlement starts with.
export async function insertStartingBuildings(client: PoolClient, worldId: string, settlementId: string) {
  await client.query(
    `INSERT INTO buildings (world_id, settlement_id, kind, level)
     SELECT $1, $2, starting.kind, 1
     FROM (
       VALUES
         ('headquarters'),
         ('warehouse'),
         ('granary'),
         ('farm'),
         ('lumber'),
         ('quarry'),
         ('iron_mine')
     ) AS starting (kind)`,
    [worldId, settlementId],
  )
}

// Adds food, wood, stone, and iron produced since the last save.
export async function accrueResources(
  worldId: string,
  userId: string,
  production: { food: number, wood: number, stone: number, iron: number },
  foodUpkeep: number,
  productionSpeed: number,
) {
  const troopUpkeep = troopUpkeepCase('garrison.kind')
  const housedUpkeep = `COALESCE((
    SELECT SUM(unit_troops.count * ${troopUpkeepCase('unit_troops.kind')})
    FROM units
    JOIN unit_troops ON unit_troops.unit_id = units.id
    WHERE units.stationed_settlement_id = settlements.id
      AND units.housed = true
  ), 0)`
  const farmOutput = levelCase('farm', 'COALESCE(farm.level, 0)', 'outputMultiplier')
  const lumberOutput = levelCase('lumber', 'COALESCE(lumber.level, 0)', 'outputMultiplier')
  const quarryOutput = levelCase('quarry', 'COALESCE(quarry.level, 0)', 'outputMultiplier')
  const ironOutput = levelCase('ironMine', 'COALESCE(iron_mine.level, 0)', 'outputMultiplier')
  const granaryCapacity = levelCase('granary', 'COALESCE(granary.level, 0)', 'storageCapacity')
  const warehouseCapacity = levelCase('warehouse', 'COALESCE(warehouse.level, 0)', 'storageCapacity')

  await db.query(
    `WITH accrual AS (
       -- elapsed_hours is the gap since the last save.
       SELECT
         settlements.id AS settlement_id,
         EXTRACT(EPOCH FROM (now() - settlement_resources.food_updated_at)) / 3600 AS elapsed_hours
       FROM settlement_resources
       JOIN settlements ON settlements.id = settlement_resources.settlement_id
       WHERE settlements.world_id = $6
         AND settlements.owner_user_id = $7
     )
       -- Food stops at the granary. Wood, stone, and iron stop at the warehouse.
       UPDATE settlement_resources
       SET
         food = LEAST(
           ${granaryCapacity},
           GREATEST(0, settlement_resources.food + CAST(FLOOR(
             (settlements.food_villagers * $1 * ${farmOutput} / 100.0
              - settlements.villagers * $2
              - COALESCE((
                SELECT SUM(garrison.count * ${troopUpkeep})
                FROM garrison
                WHERE garrison.settlement_id = settlements.id
              ), 0) * $8
              - ${housedUpkeep} * $8)
             * accrual.elapsed_hours
           ) AS integer))
         ),
         wood = LEAST(
           ${warehouseCapacity},
           settlement_resources.wood + CAST(FLOOR(
             settlements.wood_villagers * $3 * ${lumberOutput} / 100.0 * accrual.elapsed_hours
           ) AS integer)
         ),
         stone = LEAST(
           ${warehouseCapacity},
           settlement_resources.stone + CAST(FLOOR(
             settlements.stone_villagers * $4 * ${quarryOutput} / 100.0 * accrual.elapsed_hours
           ) AS integer)
         ),
         iron = LEAST(
           ${warehouseCapacity},
           settlement_resources.iron + CAST(FLOOR(
             settlements.iron_villagers * $5 * ${ironOutput} / 100.0 * accrual.elapsed_hours
           ) AS integer)
         ),
         food_updated_at = now()
       FROM accrual
       JOIN settlements ON settlements.id = accrual.settlement_id
       LEFT JOIN buildings farm
         ON farm.settlement_id = settlements.id AND farm.kind = 'farm'
       LEFT JOIN buildings lumber
         ON lumber.settlement_id = settlements.id AND lumber.kind = 'lumber'
       LEFT JOIN buildings quarry
         ON quarry.settlement_id = settlements.id AND quarry.kind = 'quarry'
       LEFT JOIN buildings iron_mine
         ON iron_mine.settlement_id = settlements.id AND iron_mine.kind = 'iron_mine'
       LEFT JOIN buildings granary
         ON granary.settlement_id = settlements.id AND granary.kind = 'granary'
       LEFT JOIN buildings warehouse
         ON warehouse.settlement_id = settlements.id AND warehouse.kind = 'warehouse'
       WHERE settlement_resources.settlement_id = accrual.settlement_id`,
    [
      production.food,
      foodUpkeep,
      production.wood,
      production.stone,
      production.iron,
      worldId,
      userId,
      productionSpeed,
    ],
  )
}

// Reads the saved settlement, including villagers, buildings, projects, garrison, and training.
export async function readSettlements(worldId: string, userId: string) {
  return db.query<SettlementRow>(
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
           - COALESCE((
             SELECT SUM(assigned_workers)::integer
             FROM construction_projects
             WHERE construction_projects.settlement_id = settlements.id
               AND construction_projects.status IN ('building', 'paused')
           ), 0),
         'food', settlements.food_villagers,
         'wood', settlements.wood_villagers,
         'stone', settlements.stone_villagers,
         'iron', settlements.iron_villagers
       ) AS villagers,
       COALESCE((
         SELECT ${levelCase('granary', 'level', 'storageCapacity')}
         FROM buildings
         WHERE settlement_id = settlements.id AND kind = 'granary'
       ), 0) AS "granaryCapacity",
       COALESCE((
         SELECT ${levelCase('warehouse', 'level', 'storageCapacity')}
         FROM buildings
         WHERE settlement_id = settlements.id AND kind = 'warehouse'
       ), 0) AS "warehouseCapacity",
       settlement_resources.food,
       settlement_resources.wood,
       settlement_resources.stone,
       settlement_resources.iron,
       (
         SELECT json_build_object(
           'headquarters', COALESCE(MAX(buildings.level) FILTER (WHERE kinds.kind = 'headquarters'), 0),
           'warehouse', COALESCE(MAX(buildings.level) FILTER (WHERE kinds.kind = 'warehouse'), 0),
           'granary', COALESCE(MAX(buildings.level) FILTER (WHERE kinds.kind = 'granary'), 0),
           'farm', COALESCE(MAX(buildings.level) FILTER (WHERE kinds.kind = 'farm'), 0),
           'lumber', COALESCE(MAX(buildings.level) FILTER (WHERE kinds.kind = 'lumber'), 0),
           'quarry', COALESCE(MAX(buildings.level) FILTER (WHERE kinds.kind = 'quarry'), 0),
           'ironMine', COALESCE(MAX(buildings.level) FILTER (WHERE kinds.kind = 'iron_mine'), 0),
           'barracks', COALESCE(MAX(buildings.level) FILTER (WHERE kinds.kind = 'barracks'), 0),
           'archeryRange', COALESCE(MAX(buildings.level) FILTER (WHERE kinds.kind = 'archery_range'), 0),
           'stable', COALESCE(MAX(buildings.level) FILTER (WHERE kinds.kind = 'stable'), 0),
           'siegeWorkshop', COALESCE(MAX(buildings.level) FILTER (WHERE kinds.kind = 'siege_workshop'), 0)
         )
         FROM (
           VALUES
             ('headquarters'),
             ('warehouse'),
             ('granary'),
             ('farm'),
             ('lumber'),
             ('quarry'),
             ('iron_mine'),
             ('barracks'),
             ('archery_range'),
             ('stable'),
             ('siege_workshop')
         ) AS kinds (kind)
         LEFT JOIN buildings
           ON buildings.settlement_id = settlements.id
          AND buildings.kind = kinds.kind
       ) AS buildings,
       (
         SELECT COALESCE(json_agg(json_build_object(
           'id', construction_projects.id,
           'kind', CASE construction_projects.kind
             WHEN 'iron_mine' THEN 'ironMine'
             WHEN 'archery_range' THEN 'archeryRange'
             WHEN 'siege_workshop' THEN 'siegeWorkshop'
             ELSE construction_projects.kind
           END,
           'targetLevel', construction_projects.target_level,
           'status', construction_projects.status,
           'requiredWorkerHours', construction_projects.required_worker_hours,
           'completedWorkerHours', construction_projects.completed_worker_hours::float8,
           'assignedWorkers', construction_projects.assigned_workers,
           'refund', json_build_object(
             'wood', FLOOR(construction_projects.wood_cost * (
               1 - (1 - ${minimumConstructionRefundPercent} / 100.0)
               * LEAST(construction_projects.completed_worker_hours, construction_projects.required_worker_hours)
               / construction_projects.required_worker_hours
             )),
             'stone', FLOOR(construction_projects.stone_cost * (
               1 - (1 - ${minimumConstructionRefundPercent} / 100.0)
               * LEAST(construction_projects.completed_worker_hours, construction_projects.required_worker_hours)
               / construction_projects.required_worker_hours
             )),
             'iron', FLOOR(construction_projects.iron_cost * (
               1 - (1 - ${minimumConstructionRefundPercent} / 100.0)
               * LEAST(construction_projects.completed_worker_hours, construction_projects.required_worker_hours)
               / construction_projects.required_worker_hours
             ))
           )
         ) ORDER BY construction_projects.created_at), '[]'::json)
         FROM construction_projects
         WHERE construction_projects.settlement_id = settlements.id
           AND construction_projects.status IN ('building', 'paused')
       ) AS projects,
       (
         SELECT COALESCE(json_object_agg(kind, count), '{}'::json)
         FROM garrison
         WHERE garrison.settlement_id = settlements.id
       ) AS garrison,
       (
         SELECT COALESCE(SUM(unit_troops.count * ${troopUpkeepCase('unit_troops.kind')}), 0)::integer
         FROM units
         JOIN unit_troops ON unit_troops.unit_id = units.id
         WHERE units.stationed_settlement_id = settlements.id
           AND units.housed = true
       ) AS housed_upkeep,
       (
         SELECT COALESCE(json_agg(json_build_object(
           'id', recruitment_orders.id,
           'kind', recruitment_orders.kind,
           'building', recruitment_orders.building,
           'status', recruitment_orders.status,
           'requiredMinutes', recruitment_orders.required_minutes::float8,
           'elapsedMinutes', recruitment_orders.elapsed_minutes::float8
         ) ORDER BY recruitment_orders.created_at), '[]'::json)
         FROM recruitment_orders
         WHERE recruitment_orders.settlement_id = settlements.id
           AND recruitment_orders.status IN ('training', 'queued')
       ) AS training
     FROM settlements
     JOIN settlement_resources
       ON settlement_resources.settlement_id = settlements.id
     WHERE settlements.world_id = $1
       AND settlements.owner_user_id = $2
     ORDER BY settlements.created_at`,
    [worldId, userId],
  )
}

// The settlement total, villagers on resource jobs, and villagers on construction.
// exceptProjectId leaves that project out of the construction count.
export async function readPopulation(
  client: Pool | PoolClient,
  settlementId: string,
  worldId: string,
  userId: string,
  exceptProjectId: string | null = null,
) {
  return client.query<{ villagers: number, resource_villagers: number, construction_workers: number }>(
    `SELECT
       villagers,
       food_villagers + wood_villagers + stone_villagers + iron_villagers AS resource_villagers,
       COALESCE((
         SELECT SUM(assigned_workers)
         FROM construction_projects
         WHERE settlement_id = settlements.id
           AND status IN ('building', 'paused')
           AND ($4::uuid IS NULL OR id <> $4)
       ), 0)::integer AS construction_workers
     FROM settlements
     WHERE id = $1
       AND world_id = $2
       AND owner_user_id = $3`,
    [settlementId, worldId, userId, exceptProjectId],
  )
}

// Sets the settlement's villager total.
export async function setVillagers(client: PoolClient, settlementId: string, villagers: number) {
  await client.query(
    'UPDATE settlements SET villagers = $2 WHERE id = $1',
    [settlementId, villagers],
  )
}

// Writes how many villagers are on food, wood, stone, and iron.
export async function saveAssignments(
  settlementId: string,
  worldId: string,
  userId: string,
  assignments: { food: number, wood: number, stone: number, iron: number },
) {
  return db.query(
    `UPDATE settlements
     SET food_villagers = $1,
         wood_villagers = $2,
         stone_villagers = $3,
         iron_villagers = $4
     WHERE id = $5
       AND world_id = $6
       AND owner_user_id = $7`,
    [
      assignments.food,
      assignments.wood,
      assignments.stone,
      assignments.iron,
      settlementId,
      worldId,
      userId,
    ],
  )
}
