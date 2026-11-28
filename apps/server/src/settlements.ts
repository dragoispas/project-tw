import type { BuildingBenefit, Buildings, Settlement, UpgradeCost, VillagerAssignments } from '@game/contracts'
import { benefitAt, levelCap, levelCase, levelCost, minimumConstructionRefundPercent, outputMultiplier, recruitmentSpeed, type BuildingKind } from './buildings.js'
import { advanceConstruction } from './construction.js'
import { db } from './db.js'
import { advanceRecruitment } from './recruitment.js'
import { advanceUnits } from './units.js'
import { troopFoodUpkeep, troopUpkeepCase, troops, type TroopKind } from './troops.js'
import { placeSettlements } from './placement.js'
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

      // These nine buildings exist at level 1. The others stay unbuilt until construction exists.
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
             ('iron_mine'),
             ('gold_mine'),
             ('market')
         ) AS starting (kind)`,
        [worldId, created.rows[0].id],
      )
    }

    // Give this player coordinates, then two nearby neutral settlements, if they are missing.
    await placeSettlements(client, worldId, userId)

    // The settlement, its resources, and its buildings are saved together. If any insert failed, execution jumps to ROLLBACK.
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
  const production = {
    food: config.productionPerVillagerPerHour.food * config.productionSpeed,
    wood: config.productionPerVillagerPerHour.wood * config.productionSpeed,
    stone: config.productionPerVillagerPerHour.stone * config.productionSpeed,
    iron: config.productionPerVillagerPerHour.iron * config.productionSpeed,
    gold: config.productionPerVillagerPerHour.gold * config.productionSpeed,
  }
  const foodUpkeep = config.foodUpkeepPerVillagerPerHour * config.productionSpeed
  const farmOutput = levelCase('farm', 'COALESCE(farm.level, 0)', 'outputMultiplier')
  const lumberOutput = levelCase('lumber', 'COALESCE(lumber.level, 0)', 'outputMultiplier')
  const quarryOutput = levelCase('quarry', 'COALESCE(quarry.level, 0)', 'outputMultiplier')
  const ironOutput = levelCase('ironMine', 'COALESCE(iron_mine.level, 0)', 'outputMultiplier')
  const goldOutput = levelCase('goldMine', 'COALESCE(gold_mine.level, 0)', 'outputMultiplier')
  const granaryCapacity = levelCase('granary', 'COALESCE(granary.level, 0)', 'storageCapacity')
  const warehouseCapacity = levelCase('warehouse', 'COALESCE(warehouse.level, 0)', 'storageCapacity')

  const troopUpkeep = troopUpkeepCase('garrison.kind')

  const housedUpkeep = `COALESCE((
    SELECT SUM(unit_troops.count * ${troopUpkeepCase('unit_troops.kind')})
    FROM units
    JOIN unit_troops ON unit_troops.unit_id = units.id
    WHERE units.stationed_settlement_id = settlements.id
      AND units.housed = true
  ), 0)`

  // Save construction progress before reading, so a finished project raises its building level first.
  await advanceConstruction(worldId, userId, config.constructionSpeed)
  await advanceUnits(worldId, config.productionSpeed)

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
             settlements.gold_villagers * $6 * ${goldOutput} / 100.0
             * EXTRACT(EPOCH FROM (now() - settlement_resources.food_updated_at)) / 3600
           ) AS integer)
         )) AS mined_gold
       FROM settlement_resources
       JOIN settlements ON settlements.id = settlement_resources.settlement_id
       LEFT JOIN buildings gold_mine
         ON gold_mine.settlement_id = settlements.id
        AND gold_mine.kind = 'gold_mine'
       WHERE settlements.world_id = $7
         AND settlements.owner_user_id = $8
     ),
     updated_resources AS (
       -- Food stops at the granary. Wood, stone, and iron stop at the warehouse. Stored gold does not.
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
              ), 0) * $9
              - ${housedUpkeep} * $9)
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
         gold = settlement_resources.gold + accrual.mined_gold,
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
       WHERE settlement_resources.settlement_id = accrual.settlement_id
     )
     -- The gold added above is removed from the unmined reserve in the same statement.
     UPDATE settlements
     SET gold_reserve = settlements.gold_reserve - accrual.mined_gold
     FROM accrual
     WHERE settlements.id = accrual.settlement_id`,
    [
      production.food,
      foodUpkeep,
      production.wood,
      production.stone,
      production.iron,
      production.gold,
      worldId,
      userId,
      config.productionSpeed,
    ],
  )

  // Finished training joins the garrison after food for the previous interval has been saved.
  await advanceRecruitment(worldId, userId, config.productionSpeed)

  // Read the balances just saved. free villagers are calculated here and are not a database column.
  const result = await db.query<Omit<Settlement, 'foodPerHour' | 'productionPerHour' | 'constructionSpeed' | 'productionSpeed' | 'upgradeCosts' | 'benefits' | 'nextBenefits' | 'troopOffers'> & { housed_upkeep: number }>(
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
           - settlements.gold_villagers
           - COALESCE((
             SELECT SUM(assigned_workers)::integer
             FROM construction_projects
             WHERE construction_projects.settlement_id = settlements.id
               AND construction_projects.status IN ('building', 'paused')
           ), 0),
         'food', settlements.food_villagers,
         'wood', settlements.wood_villagers,
         'stone', settlements.stone_villagers,
         'iron', settlements.iron_villagers,
         'gold', settlements.gold_villagers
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
       settlements.gold_reserve AS "goldReserve",
       settlement_resources.food,
       settlement_resources.wood,
       settlement_resources.stone,
       settlement_resources.iron,
       settlement_resources.gold,
       (
         SELECT json_build_object(
           'headquarters', COALESCE(MAX(buildings.level) FILTER (WHERE kinds.kind = 'headquarters'), 0),
           'warehouse', COALESCE(MAX(buildings.level) FILTER (WHERE kinds.kind = 'warehouse'), 0),
           'granary', COALESCE(MAX(buildings.level) FILTER (WHERE kinds.kind = 'granary'), 0),
           'farm', COALESCE(MAX(buildings.level) FILTER (WHERE kinds.kind = 'farm'), 0),
           'lumber', COALESCE(MAX(buildings.level) FILTER (WHERE kinds.kind = 'lumber'), 0),
           'quarry', COALESCE(MAX(buildings.level) FILTER (WHERE kinds.kind = 'quarry'), 0),
           'ironMine', COALESCE(MAX(buildings.level) FILTER (WHERE kinds.kind = 'iron_mine'), 0),
           'goldMine', COALESCE(MAX(buildings.level) FILTER (WHERE kinds.kind = 'gold_mine'), 0),
           'market', COALESCE(MAX(buildings.level) FILTER (WHERE kinds.kind = 'market'), 0),
           'barracks', COALESCE(MAX(buildings.level) FILTER (WHERE kinds.kind = 'barracks'), 0),
           'archeryRange', COALESCE(MAX(buildings.level) FILTER (WHERE kinds.kind = 'archery_range'), 0),
           'stable', COALESCE(MAX(buildings.level) FILTER (WHERE kinds.kind = 'stable'), 0),
           'siegeWorkshop', COALESCE(MAX(buildings.level) FILTER (WHERE kinds.kind = 'siege_workshop'), 0),
           'wall', COALESCE(MAX(buildings.level) FILTER (WHERE kinds.kind = 'wall'), 0),
           'watchtower', COALESCE(MAX(buildings.level) FILTER (WHERE kinds.kind = 'watchtower'), 0),
           'noble', COALESCE(MAX(buildings.level) FILTER (WHERE kinds.kind = 'noble'), 0)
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
             ('gold_mine'),
             ('market'),
             ('barracks'),
             ('archery_range'),
             ('stable'),
             ('siege_workshop'),
             ('wall'),
             ('watchtower'),
             ('noble')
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
             WHEN 'gold_mine' THEN 'goldMine'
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

  // foodPerHour is the current rate for the page. It is not stored, because it changes when villagers move.
  return result.rows.map((settlement) => {
    const { housed_upkeep, ...rest } = settlement
    return {
    ...rest,
    constructionSpeed: config.constructionSpeed,
    productionSpeed: config.productionSpeed,
    upgradeCosts: upgradeCosts(settlement.buildings),
    benefits: benefits(settlement.buildings, 0),
    nextBenefits: benefits(settlement.buildings, 1),
    garrison: garrisonCounts(settlement.garrison),
    troopOffers: troopOffers(settlement.buildings),
    productionPerHour: {
      wood: hourlyOutput(settlement.villagers.wood, production.wood, outputMultiplier('lumber', settlement.buildings.lumber)),
      stone: hourlyOutput(settlement.villagers.stone, production.stone, outputMultiplier('quarry', settlement.buildings.quarry)),
      iron: hourlyOutput(settlement.villagers.iron, production.iron, outputMultiplier('ironMine', settlement.buildings.ironMine)),
      gold: hourlyOutput(settlement.villagers.gold, production.gold, outputMultiplier('goldMine', settlement.buildings.goldMine)),
    },
    foodPerHour:
      settlement.villagers.food * production.food * outputMultiplier('farm', settlement.buildings.farm) / 100
      - settlement.villagers.total * foodUpkeep
      - troopFoodUpkeep(settlement.garrison) * config.productionSpeed
      - housed_upkeep * config.productionSpeed,
  }
  })
}

function hourlyOutput(workers: number, ratePerWorker: number, multiplier: number) {
  return workers * ratePerWorker * multiplier / 100
}

function garrisonCounts(garrison: Partial<Record<TroopKind, number>>) {
  return Object.fromEntries(
    (Object.keys(troops) as TroopKind[]).map((kind) => [kind, garrison[kind] ?? 0]),
  ) as Record<TroopKind, number>
}

function troopOffers(buildings: Buildings) {
  return (Object.entries(troops) as [TroopKind, (typeof troops)[TroopKind]][]).flatMap(([kind, unit]) => {
    const speed = recruitmentSpeed(unit.building, buildings[unit.building])
    if (speed <= 0) return []

    return [{
      kind,
      building: unit.building,
      food: unit.food,
      wood: unit.wood,
      stone: unit.stone,
      iron: unit.iron,
      gold: unit.gold,
      trainingMinutes: unit.trainingMinutes / (speed / 100),
      foodUpkeep: unit.foodUpkeep,
    }]
  })
}

function benefits(buildings: Buildings, levelOffset: number) {
  const effects = {} as Record<BuildingKind, BuildingBenefit | null>

  for (const kind of Object.keys(buildings) as BuildingKind[]) {
    effects[kind] = benefitAt(kind, buildings[kind] + levelOffset)
  }

  return effects
}

function upgradeCosts(buildings: Buildings) {
  const costs = {} as Record<BuildingKind, UpgradeCost | null>

  for (const kind of Object.keys(buildings) as BuildingKind[]) {
    const targetLevel = buildings[kind] + 1
    costs[kind] = targetLevel > levelCap(kind) ? null : levelCost(kind, targetLevel)
  }

  return costs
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

  const population = await db.query<{ villagers: number, construction_workers: number }>(
    `SELECT
       villagers,
       COALESCE((
         SELECT SUM(assigned_workers)
         FROM construction_projects
         WHERE settlement_id = settlements.id
           AND status IN ('building', 'paused')
       ), 0)::integer AS construction_workers
     FROM settlements
     WHERE id = $1
       AND world_id = $2
       AND owner_user_id = $3`,
    [settlementId, worldId, userId],
  )
  if (population.rows.length === 0) {
    throw new Error('Settlement not found')
  }
  const assignedJobs = values.reduce((sum, value) => sum + value, 0)
  if (assignedJobs + population.rows[0].construction_workers > population.rows[0].villagers) {
    throw new Error('Not enough free villagers')
  }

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
