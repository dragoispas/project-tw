import type { BuildingBenefit } from '@game/contracts'
import {
  databaseBuildingKind,
  levels,
  minimumConstructionRefundPercent,
  startingVillagers,
} from './catalog.js'
import type { BuildingKind } from './types.js'

export function isBuildingKind(value: string): value is BuildingKind {
  return value in databaseBuildingKind
}

export function constructionRefund(
  wood: number,
  stone: number,
  iron: number,
  completedWorkerHours: number,
  requiredWorkerHours: number,
) {
  const progress = requiredWorkerHours <= 0
    ? 1
    : Math.min(1, Math.max(0, completedWorkerHours / requiredWorkerHours))
  const fraction = 1 - (1 - minimumConstructionRefundPercent / 100) * progress

  return {
    wood: Math.floor(wood * fraction),
    stone: Math.floor(stone * fraction),
    iron: Math.floor(iron * fraction),
  }
}

export function storageCapacity(kind: BuildingKind, level: number) {
  return levels[kind][level - 1]?.storageCapacity ?? 0
}

export function levelCap(kind: BuildingKind) {
  return levels[kind].length
}

export function levelCost(kind: BuildingKind, targetLevel: number) {
  const cost = levels[kind][targetLevel - 1]
  if (!cost) {
    throw new Error('That building is already at its highest level')
  }

  return cost
}

export function levelCase(kind: BuildingKind, levelExpression: string, field: 'outputMultiplier' | 'storageCapacity' | 'recruitmentSpeed') {
  const branches = levels[kind].map((level, index) => {
    const value = level[field]
    if (value === undefined) {
      throw new Error(`${kind} level ${index + 1} has no ${field}`)
    }
    return `WHEN ${index + 1} THEN ${value}`
  })

  return `CASE ${levelExpression} ${branches.join(' ')} ELSE 0 END`
}

export function outputMultiplier(kind: BuildingKind, level: number) {
  return levels[kind][level - 1]?.outputMultiplier ?? 0
}

export function recruitmentSpeed(kind: BuildingKind, level: number) {
  return levels[kind][level - 1]?.recruitmentSpeed ?? 0
}

export function villagerGrant(kind: BuildingKind, level: number) {
  return levels[kind][level - 1]?.villagerGrant ?? 0
}

export function villagersAtHeadquarters(level: number) {
  let total = startingVillagers
  for (let tier = 2; tier <= level; tier += 1) {
    total += villagerGrant('headquarters', tier)
  }
  return total
}

export function benefitAt(kind: BuildingKind, level: number): BuildingBenefit | null {
  const entry = levels[kind][level - 1]
  if (!entry) return null
  if (
    entry.outputMultiplier === undefined
    && entry.storageCapacity === undefined
    && entry.recruitmentSpeed === undefined
    && !entry.villagerGrant
  ) {
    return null
  }

  return {
    outputMultiplier: entry.outputMultiplier ?? null,
    storageCapacity: entry.storageCapacity ?? null,
    recruitmentSpeed: entry.recruitmentSpeed ?? null,
    villagerGrant: entry.villagerGrant ? entry.villagerGrant : null,
  }
}
