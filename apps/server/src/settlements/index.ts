import type { VillagerAssignments } from '@game/contracts'
import { outputMultiplier } from '../buildings/helpers.js'
import { db, withTransaction } from '../db.js'
import { placeSettlements } from '../map/index.js'
import { advanceWorld, parseWorldConfig } from '../worlds/index.js'
import { benefits, foodPerHourBreakdown, garrisonCounts, hourlyOutput, troopOffers, upgradeCosts } from './helpers.js'
import {
  findOwnedSettlement,
  insertSettlement,
  insertStartingBuildings,
  insertStartingResources,
  readPopulation,
  readSettlements,
  readWorldConfig,
  saveAssignments,
} from './queries.js'

export async function ensureSettlement(worldId: string, userId: string) {
  await withTransaction(async (client) => {
    // A player gets one settlement per world. If this row exists, there is nothing to create.
    const existing = await findOwnedSettlement(client, worldId, userId)

    if (existing.rows.length === 0) {
      // The world's config is JSON. `unknown` means its shape is not trusted until parseWorldConfig checks it.
      const world = await readWorldConfig(client, worldId)
      if (world.rows.length === 0) {
        throw new Error('World not found')
      }
      parseWorldConfig(world.rows[0].config)

      const created = await insertSettlement(client, worldId, userId)
      // The resource row has to be created in this same transaction, or the settlement would exist with nothing to read.
      await insertStartingResources(client, created.rows[0].id)
      // These eight buildings exist at level 1. The others stay unbuilt until construction exists.
      await insertStartingBuildings(client, worldId, created.rows[0].id)
    }

    await placeSettlements(client, worldId)
  })
}

export async function listSettlements(worldId: string, userId: string) {
  const { config, production, foodUpkeep } = await advanceWorld(worldId, userId)

  // Read the balances just saved. free villagers are calculated in the query and are not a database column.
  const result = await readSettlements(worldId, userId)

  // foodPerHour is the current rate for the page. It is not stored, because it changes when villagers move.
  return result.rows.map((settlement) => {
    const { housed_upkeep, ...rest } = settlement
    const foodBreakdown = foodPerHourBreakdown(
      settlement.villagers.food,
      production.food,
      settlement.buildings.farm,
      settlement.villagers.total,
      foodUpkeep,
      settlement.garrison,
      housed_upkeep,
      config.productionSpeed,
    )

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
      },
      foodPerHour: foodBreakdown.farmProduction - foodBreakdown.villagerUpkeep - foodBreakdown.garrisonUpkeep - foodBreakdown.housedUpkeep,
      foodPerHourBreakdown: foodBreakdown,
    }
  })
}

export async function assignResourceVillagers(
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

  const population = await readPopulation(db, settlementId, worldId, userId)
  if (population.rows.length === 0) {
    throw new Error('Settlement not found')
  }
  const assignedJobs = values.reduce((sum, value) => sum + value, 0)
  if (assignedJobs + population.rows[0].construction_workers > population.rows[0].villagers) {
    throw new Error('Not enough free villagers')
  }

  const updated = await saveAssignments(settlementId, worldId, userId, assignments)
  if (updated.rowCount === 0) {
    throw new Error('Settlement not found')
  }
}
