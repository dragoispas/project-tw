import { isTroopKind } from '../troops/helpers.js'
import type { TroopKind } from '../troops/types.js'

export function troopCounts(requested: Record<string, unknown>) {
  const selected: Partial<Record<TroopKind, number>> = {}
  for (const [kind, value] of Object.entries(requested)) {
    if (!isTroopKind(kind) || value === 0) continue
    if (typeof value !== 'number' || !Number.isInteger(value) || value < 0) {
      throw new Error('Troop counts have to be whole numbers')
    }
    if (value > 0) selected[kind] = value
  }
  if (Object.keys(selected).length === 0) throw new Error('Choose at least one troop')
  return selected
}

export function progressBetween(departs: Date, arrives: Date, now: Date) {
  const total = arrives.getTime() - departs.getTime()
  if (total <= 0) return 1
  return Math.min(1, Math.max(0, (now.getTime() - departs.getTime()) / total))
}
