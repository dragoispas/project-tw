import type { Buildings } from '@game/contracts'

export type BuildingKind = keyof Buildings

export type BuildingLevel = {
  wood: number
  stone: number
  iron: number
  workerHours: number
  // Villagers added when this headquarters tier is reached. Tier 1 is the starting population.
  villagerGrant?: number
  // Percent of the world's base output per villager. 125 means 1.25x.
  outputMultiplier?: number
  // Stored resource cap at this level. Food uses the granary. Wood, stone, and iron use the warehouse.
  storageCapacity?: number
  // Percent of base recruitment speed. 125 means training takes 1/1.25 of the base time.
  recruitmentSpeed?: number
}

export type ActiveProject = {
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
