import { advanceConstruction } from '../buildings/index.js'
import { advanceRecruitment } from '../recruitment/index.js'
import { accrueResources } from '../settlements/queries.js'
import { advanceUnits } from '../units/index.js'
import { parseWorldConfig } from './helpers.js'
import { listWorlds, readWorldConfig, updateTestSpeed } from './queries.js'

export { listWorlds }
export { parseWorldConfig }

export async function getWorldConfig(worldId: string) {
  const result = await readWorldConfig(worldId)
  const config = result.rows[0]?.config
  if (config === undefined) {
    throw new Error('World not found')
  }

  return parseWorldConfig(config)
}

// Construction first, so a finished building level is what food uses.
// Units next, so arrivals are stationed before the page is read.
// Food after that. Recruitment last, so a troop that just finished is not charged for the gap before it existed.
export async function advanceWorld(worldId: string, userId: string) {
  const config = await getWorldConfig(worldId)
  const production = {
    food: config.productionPerVillagerPerHour.food * config.productionSpeed,
    wood: config.productionPerVillagerPerHour.wood * config.productionSpeed,
    stone: config.productionPerVillagerPerHour.stone * config.productionSpeed,
    iron: config.productionPerVillagerPerHour.iron * config.productionSpeed,
  }
  const foodUpkeep = config.foodUpkeepPerVillagerPerHour * config.productionSpeed

  await advanceConstruction(worldId, userId, config.constructionSpeed)
  await advanceUnits(worldId, config.productionSpeed)
  await accrueResources(worldId, userId, production, foodUpkeep, config.productionSpeed)
  await advanceRecruitment(worldId, userId, config.productionSpeed)

  return { config, production, foodUpkeep }
}

export async function setTestSpeed(worldId: string, speed: number) {
  if (!Number.isInteger(speed) || speed < 1 || speed > 10000) {
    throw new Error('Test speed must be a whole number from 1 to 10000')
  }

  const updated = await updateTestSpeed(worldId, speed)
  if (updated.rowCount === 0) {
    throw new Error('World not found')
  }
}
