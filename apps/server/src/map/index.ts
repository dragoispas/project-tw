import type { PoolClient } from 'pg'
import type { MapSettlement } from '@game/contracts'
import { hexDistance, nextHex } from './helpers.js'
import type { Hex } from './types.js'
import { clearCoordinates, deleteNeutrals, mapRows, ownedSettlements, setCoordinates } from './queries.js'

export { hexDistance }

export async function placeSettlements(client: PoolClient, worldId: string) {
  await deleteNeutrals(client, worldId)

  const players = await ownedSettlements(client, worldId)
  await clearCoordinates(client, worldId)

  const placed: Hex[] = []
  for (const player of players.rows) {
    const spot = nextHex(placed)
    await setCoordinates(client, player.id, spot.x, spot.y)
    placed.push(spot)
  }
}

export async function listMap(worldId: string, userId: string) {
  const result = await mapRows(worldId)
  const mine = result.rows.find((settlement) => settlement.owner_user_id === userId)

  return result.rows.map((settlement): MapSettlement => ({
    id: settlement.id,
    name: settlement.name,
    x: settlement.x,
    y: settlement.y,
    ownerUserId: settlement.owner_user_id,
    distance: mine ? hexDistance(settlement, mine) : 0,
  }))
}
