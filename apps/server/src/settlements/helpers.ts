import type { BuildingBenefit, Buildings, UpgradeCost } from '@game/contracts'
import { benefitAt, levelCap, levelCost, outputMultiplier, recruitmentSpeed } from '../buildings/helpers.js'
import type { BuildingKind } from '../buildings/types.js'
import { troops } from '../troops/catalog.js'
import { troopFoodUpkeep } from '../troops/helpers.js'
import type { TroopKind } from '../troops/types.js'

export function hourlyOutput(workers: number, ratePerWorker: number, multiplier: number) {
  return workers * ratePerWorker * multiplier / 100
}

export function garrisonCounts(garrison: Partial<Record<TroopKind, number>>) {
  return Object.fromEntries(
    (Object.keys(troops) as TroopKind[]).map((kind) => [kind, garrison[kind] ?? 0]),
  ) as Record<TroopKind, number>
}

export function troopOffers(buildings: Buildings) {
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
      trainingMinutes: unit.trainingMinutes / (speed / 100),
      foodUpkeep: unit.foodUpkeep,
    }]
  })
}

export function benefits(buildings: Buildings, levelOffset: number) {
  const effects = {} as Record<BuildingKind, BuildingBenefit | null>

  for (const kind of Object.keys(buildings) as BuildingKind[]) {
    effects[kind] = benefitAt(kind, buildings[kind] + levelOffset)
  }

  return effects
}

export function upgradeCosts(buildings: Buildings) {
  const costs = {} as Record<BuildingKind, UpgradeCost | null>

  for (const kind of Object.keys(buildings) as BuildingKind[]) {
    const targetLevel = buildings[kind] + 1
    costs[kind] = targetLevel > levelCap(kind) ? null : levelCost(kind, targetLevel)
  }

  return costs
}

export function foodPerHourBreakdown(
  foodVillagers: number,
  foodRate: number,
  farmLevel: number,
  totalVillagers: number,
  upkeepPerVillager: number,
  garrison: Partial<Record<TroopKind, number>>,
  housedUpkeep: number,
  productionSpeed: number,
) {
  return {
    farmProduction: hourlyOutput(foodVillagers, foodRate, outputMultiplier('farm', farmLevel)),
    villagerUpkeep: totalVillagers * upkeepPerVillager,
    garrisonUpkeep: troopFoodUpkeep(garrison) * productionSpeed,
    housedUpkeep: housedUpkeep * productionSpeed,
  }
}

export function foodPerHour(
  foodVillagers: number,
  foodRate: number,
  farmLevel: number,
  totalVillagers: number,
  upkeepPerVillager: number,
  garrison: Partial<Record<TroopKind, number>>,
  housedUpkeep: number,
  productionSpeed: number,
) {
  const breakdown = foodPerHourBreakdown(
    foodVillagers,
    foodRate,
    farmLevel,
    totalVillagers,
    upkeepPerVillager,
    garrison,
    housedUpkeep,
    productionSpeed,
  )

  return breakdown.farmProduction - breakdown.villagerUpkeep - breakdown.garrisonUpkeep - breakdown.housedUpkeep
}
