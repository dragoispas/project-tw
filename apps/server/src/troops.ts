import type { BuildingKind } from './buildings.js'

export type TroopKind =
  | 'spearman'
  | 'swordsman'
  | 'archer'
  | 'lightCavalry'
  | 'heavyCavalry'
  | 'ram'
  | 'catapult'

type Troop = {
  building: BuildingKind
  food: number
  wood: number
  stone: number
  iron: number
  // Base training time in minutes, before recruitment-building speed.
  trainingMinutes: number
  foodUpkeep: number
  // Minutes to travel one coordinate unit, before the world movement multiplier.
  travelMinutes: number
  carryingCapacity: number
}

export const troops: Record<TroopKind, Troop> = {
  spearman: {
    building: 'barracks',
    food: 60,
    wood: 40,
    stone: 0,
    iron: 20,
    trainingMinutes: 12,
    foodUpkeep: 1,
    travelMinutes: 18,
    carryingCapacity: 25,
  },
  swordsman: {
    building: 'barracks',
    food: 50,
    wood: 30,
    stone: 0,
    iron: 70,
    trainingMinutes: 18,
    foodUpkeep: 1,
    travelMinutes: 22,
    carryingCapacity: 15,
  },
  archer: {
    building: 'archeryRange',
    food: 60,
    wood: 80,
    stone: 0,
    iron: 20,
    trainingMinutes: 18,
    foodUpkeep: 1,
    travelMinutes: 20,
    carryingCapacity: 10,
  },
  lightCavalry: {
    building: 'stable',
    food: 120,
    wood: 60,
    stone: 0,
    iron: 100,
    trainingMinutes: 30,
    foodUpkeep: 2,
    travelMinutes: 10,
    carryingCapacity: 80,
  },
  heavyCavalry: {
    building: 'stable',
    food: 220,
    wood: 80,
    stone: 0,
    iron: 300,
    trainingMinutes: 60,
    foodUpkeep: 4,
    travelMinutes: 15,
    carryingCapacity: 50,
  },
  ram: {
    building: 'siegeWorkshop',
    food: 100,
    wood: 350,
    stone: 0,
    iron: 150,
    trainingMinutes: 90,
    foodUpkeep: 5,
    travelMinutes: 30,
    carryingCapacity: 0,
  },
  catapult: {
    building: 'siegeWorkshop',
    food: 100,
    wood: 500,
    stone: 300,
    iron: 250,
    trainingMinutes: 120,
    foodUpkeep: 8,
    travelMinutes: 30,
    carryingCapacity: 0,
  },
}

export function troop(kind: TroopKind) {
  return troops[kind]
}

export function isTroopKind(value: string): value is TroopKind {
  return value in troops
}

export function troopUpkeepCase(kindExpression: string) {
  const branches = Object.entries(troops).map(([kind, unit]) => `WHEN '${kind}' THEN ${unit.foodUpkeep}`)
  return `CASE ${kindExpression} ${branches.join(' ')} ELSE 0 END`
}

export function troopFoodUpkeep(garrison: Partial<Record<TroopKind, number>>) {
  return Object.entries(garrison).reduce((sum, [kind, count]) => {
    if (!isTroopKind(kind) || count === undefined) return sum
    return sum + count * troops[kind].foodUpkeep
  }, 0)
}

export function troopsAt(building: BuildingKind) {
  return Object.entries(troops)
    .filter(([, unit]) => unit.building === building)
    .map(([kind]) => kind as TroopKind)
}
