import type { WorldConfig } from './types.js'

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
    },
    foodUpkeepPerVillagerPerHour: wholeNumber(
      config.foodUpkeepPerVillagerPerHour,
      'foodUpkeepPerVillagerPerHour',
    ),
    constructionSpeed: config.constructionSpeed === undefined
      ? 1
      : positiveInteger(config.constructionSpeed, 'constructionSpeed'),
    productionSpeed: config.productionSpeed === undefined
      ? 1
      : positiveInteger(config.productionSpeed, 'productionSpeed'),
  }
}

function wholeNumber(value: unknown, name: string) {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 0) {
    throw new Error(`World config ${name} must be a whole number of 0 or more`)
  }

  return value
}

function positiveInteger(value: unknown, name: string) {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 1) {
    throw new Error(`World config ${name} must be a whole number of 1 or more`)
  }

  return value
}
