import type { BuildingKind } from '../buildings/types.js'

export type TroopKind =
  | 'spearman'
  | 'swordsman'
  | 'archer'
  | 'lightCavalry'
  | 'heavyCavalry'
  | 'ram'
  | 'catapult'

export type Troop = {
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
