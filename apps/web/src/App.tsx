import { useEffect, useState } from 'react'
import { Show, SignInButton, SignUpButton, UserButton, useAuth } from '@clerk/react'
import type { Health, World, Settlement } from '@game/contracts'

export function App() {
  return (
    <main>
      <Show when="signed-out">
        <SignInButton />
        <SignUpButton />
      </Show>
      <Show when="signed-in">
        <UserButton />
        <Game />
      </Show>
    </main>
  )
}

const villagerJobs = [
  ['food', 'Food'],
  ['wood', 'Wood'],
  ['stone', 'Stone'],
  ['iron', 'Iron'],
  ['gold', 'Gold'],
] as const

function Game() {
  const { getToken } = useAuth()
  const [health, setHealth] = useState<Health | null>(null)
  const [worlds, setWorlds] = useState<World[]>([])
  const [error, setError] = useState<string | null>(null)
  const [settlements, setSettlements] = useState<Settlement[]>([])

  async function moveVillager(
    worldId: string,
    settlement: Settlement,
    job: (typeof villagerJobs)[number][0],
    change: number,
  ) {
    const nextCount = settlement.villagers[job] + change
    if (nextCount < 0 || (change > 0 && settlement.villagers.free === 0)) return

    const token = await getToken()
    const response = await fetch(
      `/worlds/${worldId}/settlements/${settlement.id}/assignments`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          food: settlement.villagers.food,
          wood: settlement.villagers.wood,
          stone: settlement.villagers.stone,
          iron: settlement.villagers.iron,
          gold: settlement.villagers.gold,
          [job]: nextCount,
        }),
      },
    )

    if (!response.ok) {
      setError(`Server responded with ${response.status}`)
      return
    }

    setSettlements(await response.json() as Settlement[])
  }

  useEffect(() => {
    let ignore = false

    async function load() {
      const token = await getToken()
      const headers = { Authorization: `Bearer ${token}` }

      const healthResponse = await fetch('/health', { headers })
      if (!healthResponse.ok) {
        throw new Error(`Server responded with ${healthResponse.status}`)
      }
      const loadedHealth = await healthResponse.json() as Health
      if (ignore) return
      setHealth(loadedHealth)

      const worldsResponse = await fetch('/worlds', { headers })
      if (!worldsResponse.ok) {
        throw new Error(`Server responded with ${worldsResponse.status}`)
      }
      const loadedWorlds = await worldsResponse.json() as World[]
      if (ignore) return
      setWorlds(loadedWorlds)

      const world = loadedWorlds[0]
      if (!world) return

      const settlementsResponse = await fetch(`/worlds/${world.id}/settlements`, { headers })
      if (!settlementsResponse.ok) {
        throw new Error(`Server responded with ${settlementsResponse.status}`)
      }
      const loadedSettlements = await settlementsResponse.json() as Settlement[]
      if (!ignore) setSettlements(loadedSettlements)
    }

    load().catch((caught: unknown) => {
      if (ignore) return
      const message = caught instanceof Error ? caught.message : 'Unknown error'
      setError(message)
    })

    return () => {
      ignore = true
    }
  }, [getToken])

  if (error) return <p>Server unavailable: {error}</p>
  if (!health) return <p>Checking server...</p>

  return (
    <>
      <p>Server status: {health.status}</p>
      <ul>
        {worlds.map((world) => (
          <li key={world.id}>
            {world.name}
            <ul>
              {settlements.map((settlement) => (
                <li key={settlement.id}>
                  {settlement.name}
                  <div>Villagers: {settlement.villagers.total}</div>
                  <div>Free villagers: {settlement.villagers.free}</div>
                  <div>Food: {settlement.food} / {settlement.granaryCapacity}</div>
                  <div>Food per hour: {settlement.foodPerHour}</div>
                  <div>Wood: {settlement.wood} / {settlement.warehouseCapacity}</div>
                  <div>Stone: {settlement.stone} / {settlement.warehouseCapacity}</div>
                  <div>Iron: {settlement.iron} / {settlement.warehouseCapacity}</div>
                  <div>Gold: {settlement.gold}</div>
                  <div>Unmined gold: {settlement.goldReserve}</div>
                  {villagerJobs.map(([job, label]) => (
                    <div key={job}>
                      <button type="button" onClick={() => moveVillager(world.id, settlement, job, -1)}>-</button>
                      {label} villagers: {settlement.villagers[job]}
                      <button type="button" onClick={() => moveVillager(world.id, settlement, job, 1)}>+</button>
                    </div>
                  ))}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </>
  )
}
