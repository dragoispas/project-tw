import type { BuildingKind } from '../buildings/types.js'
import { troops } from './catalog.js'
import type { TroopKind } from './types.js'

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
