import { troops, type TroopKind } from './troops.js'

export type TroopStack = Record<TroopKind, number>

const kinds = Object.keys(troops) as TroopKind[]

export type FightResult = {
  attacker: TroopStack
  defender: TroopStack
  winner: 'attacker' | 'defender'
  rounds: number
  lines: string[]
}

export function emptyStack(): TroopStack {
  return Object.fromEntries(kinds.map((kind) => [kind, 0])) as TroopStack
}

export function fight(attackers: TroopStack, defenders: TroopStack): FightResult {
  let attacker = { ...attackers }
  let defender = { ...defenders }
  const attackerRemainder = emptyStack()
  const defenderRemainder = emptyStack()
  const lines = [
    `Attackers: ${describe(attacker)}`,
    `Defenders: ${describe(defender)}`,
  ]
  let rounds = 0

  while (alive(attacker) && alive(defender) && rounds < 30) {
    rounds += 1
    const attackerDamage = damageAgainst(attacker, defender)
    const defenderDamage = damageAgainst(defender, attacker)
    attacker = applyDamage(attacker, defenderDamage, attackerRemainder)
    defender = applyDamage(defender, attackerDamage, defenderRemainder)
    lines.push(`Round ${rounds}: attackers ${describe(attacker)}; defenders ${describe(defender)}`)
  }

  let winner: 'attacker' | 'defender'
  if (!alive(attacker) && !alive(defender)) {
    winner = 'defender'
    lines.push('Both sides fell in the same round. The settlement holds.')
  } else if (!alive(attacker)) {
    winner = 'defender'
    lines.push('The attackers were defeated.')
  } else if (!alive(defender)) {
    winner = 'attacker'
    lines.push('The defenders were defeated.')
  } else if (hitPoints(attacker) > hitPoints(defender)) {
    defender = emptyStack()
    winner = 'attacker'
    lines.push('The attackers still held the field when the fighting stopped.')
  } else {
    attacker = emptyStack()
    winner = 'defender'
    lines.push('The defenders still held the settlement when the fighting stopped.')
  }

  return { attacker, defender, winner, rounds, lines }
}

export function shareSurvivors(groups: { troops: TroopStack }[], survivors: TroopStack) {
  const result = groups.map(() => emptyStack())
  for (const kind of kinds) {
    const total = groups.reduce((sum, group) => sum + (group.troops[kind] ?? 0), 0)
    const left = survivors[kind] ?? 0
    if (total === 0 || left === 0) continue
    const exact = groups.map((group) => (left * (group.troops[kind] ?? 0)) / total)
    exact.forEach((value, index) => {
      result[index][kind] = Math.floor(value)
    })
    let spare = left - result.reduce((sum, stack) => sum + stack[kind], 0)
    const order = exact
      .map((value, index) => ({
        index,
        fraction: value - Math.floor(value),
        count: groups[index].troops[kind] ?? 0,
      }))
      .sort((leftEntry, rightEntry) => rightEntry.fraction - leftEntry.fraction || rightEntry.count - leftEntry.count)
    for (const entry of order) {
      if (spare <= 0) break
      if (entry.count <= 0) continue
      result[entry.index][kind] += 1
      spare -= 1
    }
  }
  return result
}

function damageAgainst(side: TroopStack, enemy: TroopStack) {
  const enemyTotal = total(enemy)
  let raw = 0
  for (const kind of kinds) {
    const count = side[kind] ?? 0
    if (count <= 0) continue
    raw += count * troops[kind].attack * bonus(kind, enemy, enemyTotal)
  }
  const damage = emptyStack()
  if (enemyTotal <= 0) return damage
  for (const kind of kinds) {
    const count = enemy[kind] ?? 0
    if (count <= 0) continue
    const share = raw * count / enemyTotal
    damage[kind] = share * 100 / (100 + troops[kind].armor)
  }
  return damage
}

function bonus(kind: TroopKind, enemy: TroopStack, enemyTotal: number) {
  const spec = troops[kind].attackBonus
  if (!spec || enemyTotal <= 0) return 1
  const matched = spec.against.reduce((sum, target) => sum + (enemy[target] ?? 0), 0)
  const multiplier = 1 + spec.percent / 100
  return 1 + (matched / enemyTotal) * (multiplier - 1)
}

function applyDamage(side: TroopStack, damage: TroopStack, remainder: TroopStack) {
  const next = emptyStack()
  for (const kind of kinds) {
    const count = side[kind] ?? 0
    const hitPoints = troops[kind].hitPoints
    const pool = (remainder[kind] ?? 0) + (damage[kind] ?? 0)
    const lost = Math.min(count, Math.floor(pool / hitPoints))
    remainder[kind] = pool - lost * hitPoints
    next[kind] = count - lost
  }
  return next
}

function alive(stack: TroopStack) {
  return total(stack) > 0
}

function total(stack: TroopStack) {
  return kinds.reduce((sum, kind) => sum + (stack[kind] ?? 0), 0)
}

function hitPoints(stack: TroopStack) {
  return kinds.reduce((sum, kind) => sum + (stack[kind] ?? 0) * troops[kind].hitPoints, 0)
}

function describe(stack: TroopStack) {
  const parts = kinds.filter((kind) => (stack[kind] ?? 0) > 0).map((kind) => `${stack[kind]} ${kind}`)
  return parts.length > 0 ? parts.join(', ') : 'none'
}
