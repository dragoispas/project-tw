export type MapSettlement = {
  id: string
  name: string
  x: number
  y: number
  ownerUserId: string | null
  distance: number
}

export type Health = {
  status: string
}

export type World = {
  id: string
  name: string
}

export type VillagerJob = 'food' | 'wood' | 'stone' | 'iron' | 'gold'

export type Villagers = {
  total: number
  free: number
  food: number
  wood: number
  stone: number
  iron: number
  gold: number
}

export type VillagerAssignments = Pick<Villagers, VillagerJob>

export type Buildings = {
  headquarters: number
  warehouse: number
  granary: number
  farm: number
  lumber: number
  quarry: number
  ironMine: number
  goldMine: number
  market: number
  barracks: number
  archeryRange: number
  stable: number
  siegeWorkshop: number
  wall: number
  watchtower: number
  noble: number
}

export const buildingLevelCaps: Record<keyof Buildings, number> = {
  headquarters: 5,
  warehouse: 10,
  granary: 10,
  farm: 5,
  lumber: 5,
  quarry: 5,
  ironMine: 5,
  goldMine: 1,
  market: 1,
  barracks: 5,
  archeryRange: 5,
  stable: 5,
  siegeWorkshop: 5,
  wall: 5,
  watchtower: 5,
  noble: 1,
}

export type ConstructionProject = {
  id: string
  kind: keyof Buildings
  targetLevel: number
  status: 'building' | 'paused'
  requiredWorkerHours: number
  completedWorkerHours: number
  assignedWorkers: number
  refund: {
    wood: number
    stone: number
    iron: number
  }
}

export type UpgradeCost = {
  wood: number
  stone: number
  iron: number
  workerHours: number
}

export type BuildingBenefit = {
  outputMultiplier: number | null
  storageCapacity: number | null
  recruitmentSpeed: number | null
  defenseMultiplier: number | null
  hitPoints: number | null
  detectionRadius: number | null
  villagerGrant: number | null
}

export type BattleReport = {
  id: string
  unitName: string
  settlementId: string
  winner: 'attacker' | 'defender'
  captured: boolean
  summary: string
  createdAt: string
  youAre: 'attacker' | 'defender'
}

export type UnitCommand = {
  order: 'support' | 'attack'
  destinationSettlementId: string
  returnSettlementId: string | null
}

export type Unit = {
  id: string
  name: string
  stationedSettlementId: string | null
  foodSupply: number
  housed: boolean
  travelling: boolean
  returning: boolean
  attacking: boolean
  retreatOnAttack: boolean
  canRetreatOnAttack: boolean
  returnSettlementId: string | null
  returnSettlementName: string | null
  destinationSettlementId: string | null
  destinationName: string | null
  stationedName: string | null
  arrivesAt: string | null
  distance: number | null
  troops: Garrison
}

export type UnitList = {
  units: Unit[]
  incoming: Unit[]
  hosted: Unit[]
}

export type TroopKind =
  | 'spearman'
  | 'swordsman'
  | 'archer'
  | 'scout'
  | 'lightCavalry'
  | 'heavyCavalry'
  | 'ram'
  | 'catapult'
  | 'noble'

export type Garrison = Record<TroopKind, number>

export type TrainingOrder = {
  id: string
  kind: TroopKind
  building: keyof Buildings
  status: 'training' | 'queued'
  requiredMinutes: number
  elapsedMinutes: number
}

export type TroopOffer = {
  kind: TroopKind
  building: keyof Buildings
  food: number
  wood: number
  stone: number
  iron: number
  gold: number
  trainingMinutes: number
  foodUpkeep: number
}

export type ProductionPerHour = {
  wood: number
  stone: number
  iron: number
  gold: number
}

export type Settlement = {
  id: string
  name: string
  food: number 
  wood: number
  stone: number
  iron: number
  gold: number
  granaryCapacity: number
  warehouseCapacity: number
  goldReserve: number
  foodPerHour: number
  productionPerHour: ProductionPerHour
  constructionSpeed: number
  productionSpeed: number
  villagers: Villagers
  buildings: Buildings
  projects: ConstructionProject[]
  upgradeCosts: Record<keyof Buildings, UpgradeCost | null>
  benefits: Record<keyof Buildings, BuildingBenefit | null>
  nextBenefits: Record<keyof Buildings, BuildingBenefit | null>
  garrison: Garrison
  training: TrainingOrder[]
  troopOffers: TroopOffer[]
}