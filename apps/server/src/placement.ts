import type { PoolClient } from 'pg'
import type { MapSettlement } from '@game/contracts'
import { db } from './db.js'

const playerSeparationSquared = 64
const neutralMinSquared = 4

type PlacedSettlement = {
  id: string
  x: number
  y: number
  ownerUserId: string | null
}

function squaredDistance(x: number, y: number, point: { x: number, y: number }) {
  const dx = x - point.x
  const dy = y - point.y
  return dx * dx + dy * dy
}

function tooCloseToSettlement(placed: PlacedSettlement[], x: number, y: number) {
  return placed.some((point) => squaredDistance(x, y, point) < neutralMinSquared)
}

function hashText(value: string) {
  let hash = 2166136261
  for (const character of value) {
    hash ^= character.charCodeAt(0)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

const placementVersion = 7

function randomGenerator(seed: number) {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6D2B79F5) >>> 0
    let value = state
    value = Math.imul(value ^ (value >>> 15), value | 1)
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61)
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }
}

function shuffle<T>(items: T[], random: () => number) {
  const copy = [...items]
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(random() * (index + 1))
    const current = copy[index]
    copy[index] = copy[swap]
    copy[swap] = current
  }
  return copy
}

function playerSpotFits(placed: PlacedSettlement[], x: number, y: number) {
  return !placed.some((point) => {
    const distance = squaredDistance(x, y, point)
    if (point.ownerUserId) return distance < playerSeparationSquared
    return distance < neutralMinSquared
  })
}

function nextPlayerSpot(placed: PlacedSettlement[], seed: number) {
  if (!placed.some((point) => point.ownerUserId)) return { x: 0, y: 0 }

  const random = randomGenerator(seed)
  for (let inner = 0; inner <= 400; inner += 3) {
    const outer = inner + 3
    const candidates: { x: number, y: number }[] = []
    for (let y = -outer; y <= outer; y += 1) {
      for (let x = -outer; x <= outer; x += 1) {
        const distance = x * x + y * y
        if (distance < inner * inner || distance > outer * outer) continue
        if (!playerSpotFits(placed, x, y)) continue
        candidates.push({ x, y })
      }
    }
    if (candidates.length === 0) continue
    return shuffle(candidates, random)[0]
  }

  throw new Error('No room for a settlement')
}

function nextNeutralSpots(placed: PlacedSettlement[], player: PlacedSettlement, count: number) {
  const others = placed.filter((point) => point.ownerUserId !== null && point.id !== player.id)
  const nearest = others.reduce(
    (min, other) => Math.min(min, squaredDistance(player.x, player.y, other)),
    Number.POSITIVE_INFINITY,
  )
  const radius = Number.isFinite(nearest) ? Math.floor(Math.sqrt(nearest) / 2) : 3
  const candidates: { x: number, y: number }[] = []

  for (let y = player.y - radius; y <= player.y + radius; y += 1) {
    for (let x = player.x - radius; x <= player.x + radius; x += 1) {
      const fromPlayer = squaredDistance(x, y, player)
      if (fromPlayer < neutralMinSquared) continue
      const closerToSomeoneElse = others.some((other) => squaredDistance(x, y, other) <= fromPlayer)
      if (closerToSomeoneElse) continue
      if (tooCloseToSettlement(placed, x, y)) continue
      candidates.push({ x, y })
    }
  }

  const random = randomGenerator(hashText(player.ownerUserId ?? player.id))
  const chosen: { x: number, y: number }[] = []
  for (const spot of shuffle(candidates, random)) {
    const tooClose = chosen.some((existing) => squaredDistance(spot.x, spot.y, existing) < neutralMinSquared)
    if (tooClose) continue
    chosen.push(spot)
    if (chosen.length === count) return chosen
  }

  throw new Error('No room for a neutral settlement')
}

function layoutMatchesRules(rows: {
  x: number | null
  y: number | null
  owner_user_id: string | null
  spawned_for_user_id: string | null
}[]) {
  const players = rows.filter((row) => row.owner_user_id && row.x !== null && row.y !== null)
  for (let index = 0; index < players.length; index += 1) {
    for (let other = index + 1; other < players.length; other += 1) {
      const left = players[index]
      const right = players[other]
      if (left.x === null || left.y === null || right.x === null || right.y === null) continue
      if (squaredDistance(left.x, left.y, { x: right.x, y: right.y }) < playerSeparationSquared) {
        return false
      }
    }
  }

  for (const neutral of rows) {
    if (!neutral.spawned_for_user_id || neutral.x === null || neutral.y === null) continue
    const neutralX = neutral.x
    const neutralY = neutral.y
    const owner = players.find((player) => player.owner_user_id === neutral.spawned_for_user_id)
    if (!owner || owner.x === null || owner.y === null) continue
    const distance = squaredDistance(neutralX, neutralY, { x: owner.x, y: owner.y })
    if (distance < neutralMinSquared) return false
    const closerToSomeoneElse = players.some((other) => {
      if (other.owner_user_id === neutral.spawned_for_user_id) return false
      if (other.x === null || other.y === null) return false
      return squaredDistance(neutralX, neutralY, { x: other.x, y: other.y }) <= distance
    })
    if (closerToSomeoneElse) return false
  }

  return true
}

export async function placeSettlements(client: PoolClient, worldId: string, userId: string) {
  const rows = await client.query<{
    id: string
    x: number | null
    y: number | null
    owner_user_id: string | null
    spawned_for_user_id: string | null
  }>(
    `SELECT id, x, y, owner_user_id, spawned_for_user_id
     FROM settlements
     WHERE world_id = $1
     ORDER BY created_at
     FOR UPDATE`,
    [worldId],
  )

  const world = await client.query<{ config: { placementVersion?: number } }>(
    'SELECT config FROM worlds WHERE id = $1 FOR UPDATE',
    [worldId],
  )
  const savedVersion = world.rows[0]?.config?.placementVersion ?? 0
  const settlements = rows.rows
  let placed: PlacedSettlement[] = []

  if (savedVersion !== placementVersion || !layoutMatchesRules(settlements)) {
    await client.query('UPDATE settlements SET x = NULL, y = NULL WHERE world_id = $1', [worldId])
    await client.query(
      `UPDATE worlds
       SET config = jsonb_set(config, '{placementVersion}', to_jsonb($2::int), true)
       WHERE id = $1`,
      [worldId, placementVersion],
    )
  } else {
    for (const row of settlements) {
      if (row.x === null || row.y === null) continue
      placed.push({ id: row.id, x: row.x, y: row.y, ownerUserId: row.owner_user_id })
    }
  }

  for (const playerRow of settlements) {
    if (!playerRow.owner_user_id) continue

    let player = placed.find((settlement) => settlement.id === playerRow.id)
    if (!player) {
      const spot = nextPlayerSpot(placed, hashText(`${worldId}:${playerRow.owner_user_id}`))
      await client.query(
        'UPDATE settlements SET x = $1, y = $2 WHERE id = $3',
        [spot.x, spot.y, playerRow.id],
      )
      player = { id: playerRow.id, x: spot.x, y: spot.y, ownerUserId: playerRow.owner_user_id }
      placed.push(player)
    }

    const neutralRows = settlements.filter((row) => row.spawned_for_user_id === playerRow.owner_user_id)
    const unplacedNeutrals = neutralRows.filter((row) => !placed.some((settlement) => settlement.id === row.id))
    const inserts = Math.max(0, 2 - neutralRows.length)
    const spots = unplacedNeutrals.length + inserts > 0
      ? nextNeutralSpots(placed, player, unplacedNeutrals.length + inserts)
      : []

    for (let index = 0; index < unplacedNeutrals.length; index += 1) {
      const neutral = unplacedNeutrals[index]
      const spot = spots[index]
      await client.query(
        'UPDATE settlements SET x = $1, y = $2 WHERE id = $3',
        [spot.x, spot.y, neutral.id],
      )
      placed.push({ id: neutral.id, x: spot.x, y: spot.y, ownerUserId: null })
    }

    for (let index = unplacedNeutrals.length; index < spots.length; index += 1) {
      const spot = spots[index]
      const created = await client.query<{ id: string }>(
        `INSERT INTO settlements (world_id, name, x, y, spawned_for_user_id)
         VALUES ($1, 'Neutral Settlement', $2, $3, $4)
         RETURNING id`,
        [worldId, spot.x, spot.y, playerRow.owner_user_id],
      )
      placed.push({ id: created.rows[0].id, x: spot.x, y: spot.y, ownerUserId: null })
    }
  }
}

export async function listMap(worldId: string, userId: string) {
  const result = await db.query<{
    id: string
    name: string
    x: number
    y: number
    owner_user_id: string | null
  }>(
    `SELECT id, name, x, y, owner_user_id
     FROM settlements
     WHERE world_id = $1
       AND x IS NOT NULL
       AND y IS NOT NULL
     ORDER BY created_at`,
    [worldId],
  )

  const mine = result.rows.find((settlement) => settlement.owner_user_id === userId)

  return result.rows.map((settlement): MapSettlement => ({
    id: settlement.id,
    name: settlement.name,
    x: settlement.x,
    y: settlement.y,
    ownerUserId: settlement.owner_user_id,
    distance: mine
      ? Math.round(Math.hypot(settlement.x - mine.x, settlement.y - mine.y) * 10) / 10
      : 0,
  }))
}
