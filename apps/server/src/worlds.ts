import type { World } from '@game/contracts'
import { db } from './db.js'

export type WorldConfig = {
  version: number
  productionPerVillagerPerHour: {
    food: number
    wood: number
    stone: number
    iron: number
    gold: number
  }
  foodUpkeepPerVillagerPerHour: number
  goldReserve: number
}

export async function listWorlds() {
  const result = await db.query<World>(
    'SELECT id, name FROM worlds ORDER BY created_at',
  )

  return result.rows
}

export async function getWorldConfig(worldId: string) {
  const result = await db.query<{ config: unknown }>(
    'SELECT config FROM worlds WHERE id = $1',
    [worldId],
  )

  const config = result.rows[0]?.config
  if (config === undefined) {
    throw new Error('World not found')
  }

  return parseWorldConfig(config)
}

export function parseWorldConfig(value: unknown): WorldConfig {
  if (typeof value !== 'object' || value === null) {
    throw new Error('World config is missing')
  }

  const config = value as Record<string, unknown>
  const rates = config.productionPerVillagerPerHour
  if (typeof rates !== 'object' || rates === null) {
    throw new Error('World config production rates are missing')
  }

  const production = rates as Record<string, unknown>

  return {
    version: wholeNumber(config.version, 'version'),
    productionPerVillagerPerHour: {
      food: wholeNumber(production.food, 'productionPerVillagerPerHour.food'),
      wood: wholeNumber(production.wood, 'productionPerVillagerPerHour.wood'),
      stone: wholeNumber(production.stone, 'productionPerVillagerPerHour.stone'),
      iron: wholeNumber(production.iron, 'productionPerVillagerPerHour.iron'),
      gold: wholeNumber(production.gold, 'productionPerVillagerPerHour.gold'),
    },
    foodUpkeepPerVillagerPerHour: wholeNumber(
      config.foodUpkeepPerVillagerPerHour,
      'foodUpkeepPerVillagerPerHour',
    ),
    goldReserve: wholeNumber(config.goldReserve, 'goldReserve'),
  }
}

function wholeNumber(value: unknown, name: string) {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 0) {
    throw new Error(`World config ${name} must be a whole number of 0 or more`)
  }

  return value
}
