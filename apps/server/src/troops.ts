import type { BuildingKind } from './buildings.js'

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

type Troop = {
  building: BuildingKind
  food: number
  wood: number
  stone: number
  iron: number
  gold: number
  // Base training time in minutes, before recruitment-building speed.
  trainingMinutes: number
  foodUpkeep: number
  attack: number
  hitPoints: number
  armor: number
  // Minutes to travel one coordinate unit, before the world movement multiplier.
  travelMinutes: number
  carryingCapacity: number
  // Extra attack percent against the listed troops. 150 means 2.5x attack.
  attackBonus?: { against: TroopKind[], percent: number }
  scoutStrength?: number
  wallDamage?: number
  buildingDamage?: number
}

export const troops: Record<TroopKind, Troop> = {
  spearman: {
    building: 'barracks',
    food: 60,
    wood: 40,
    stone: 0,
    iron: 20,
    gold: 0,
    trainingMinutes: 12,
    foodUpkeep: 1,
    attack: 10,
    hitPoints: 90,
    armor: 5,
    travelMinutes: 18,
    carryingCapacity: 25,
    attackBonus: { against: ['lightCavalry', 'heavyCavalry'], percent: 150 },
  },
  swordsman: {
    building: 'barracks',
    food: 50,
    wood: 30,
    stone: 0,
    iron: 70,
    gold: 0,
    trainingMinutes: 18,
    foodUpkeep: 1,
    attack: 18,
    hitPoints: 130,
    armor: 15,
    travelMinutes: 22,
    carryingCapacity: 15,
  },
  archer: {
    building: 'archeryRange',
    food: 60,
    wood: 80,
    stone: 0,
    iron: 20,
    gold: 0,
    trainingMinutes: 18,
    foodUpkeep: 1,
    attack: 24,
    hitPoints: 70,
    armor: 3,
    travelMinutes: 20,
    carryingCapacity: 10,
    attackBonus: { against: ['spearman', 'swordsman'], percent: 40 },
  },
  scout: {
    building: 'stable',
    food: 80,
    wood: 50,
    stone: 0,
    iron: 20,
    gold: 0,
    trainingMinutes: 15,
    foodUpkeep: 1,
    attack: 2,
    hitPoints: 50,
    armor: 1,
    travelMinutes: 8,
    carryingCapacity: 0,
    scoutStrength: 10,
  },
  lightCavalry: {
    building: 'stable',
    food: 120,
    wood: 60,
    stone: 0,
    iron: 100,
    gold: 0,
    trainingMinutes: 30,
    foodUpkeep: 2,
    attack: 38,
    hitPoints: 125,
    armor: 8,
    travelMinutes: 10,
    carryingCapacity: 80,
    attackBonus: { against: ['archer', 'scout', 'ram', 'catapult'], percent: 100 },
  },
  heavyCavalry: {
    building: 'stable',
    food: 220,
    wood: 80,
    stone: 0,
    iron: 300,
    gold: 0,
    trainingMinutes: 60,
    foodUpkeep: 4,
    attack: 65,
    hitPoints: 260,
    armor: 28,
    travelMinutes: 15,
    carryingCapacity: 50,
    attackBonus: { against: ['swordsman'], percent: 25 },
  },
  ram: {
    building: 'siegeWorkshop',
    food: 100,
    wood: 350,
    stone: 0,
    iron: 150,
    gold: 0,
    trainingMinutes: 90,
    foodUpkeep: 5,
    attack: 5,
    hitPoints: 220,
    armor: 20,
    travelMinutes: 30,
    carryingCapacity: 0,
    wallDamage: 60,
  },
  catapult: {
    building: 'siegeWorkshop',
    food: 100,
    wood: 500,
    stone: 300,
    iron: 250,
    gold: 0,
    trainingMinutes: 120,
    foodUpkeep: 8,
    attack: 5,
    hitPoints: 160,
    armor: 10,
    travelMinutes: 30,
    carryingCapacity: 0,
    buildingDamage: 50,
  },
  noble: {
    building: 'noble',
    food: 0,
    wood: 0,
    stone: 0,
    iron: 0,
    gold: 10000,
    trainingMinutes: 24 * 60,
    foodUpkeep: 10,
    attack: 1,
    hitPoints: 100,
    armor: 5,
    travelMinutes: 35,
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
