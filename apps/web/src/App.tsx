import { useEffect, useState } from 'react'
import { Show, SignInButton, SignUpButton, UserButton, useAuth } from '@clerk/react'
import type { BuildingBenefit, ConstructionProject, Health, Settlement, TroopKind, TroopOffer, World } from '@game/contracts'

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

const buildingLevels = [
  ['headquarters', 'Headquarters'],
  ['warehouse', 'Warehouse'],
  ['granary', 'Granary'],
  ['farm', 'Farm'],
  ['lumber', 'Lumber'],
  ['quarry', 'Quarry'],
  ['ironMine', 'Iron mine'],
  ['goldMine', 'Gold mine'],
  ['market', 'Market'],
  ['barracks', 'Barracks'],
  ['archeryRange', 'Archery range'],
  ['stable', 'Stable'],
  ['siegeWorkshop', 'Siege workshop'],
  ['wall', 'Wall'],
  ['watchtower', 'Watchtower'],
  ['noble', 'Noble'],
] as const

const villagerJobs = [
  ['food', 'Food'],
  ['wood', 'Wood'],
  ['stone', 'Stone'],
  ['iron', 'Iron'],
  ['gold', 'Gold'],
] as const

const troopLabels: Record<TroopKind, string> = {
  spearman: 'Spearman',
  swordsman: 'Swordsman',
  archer: 'Archer',
  scout: 'Scout',
  lightCavalry: 'Light cavalry',
  heavyCavalry: 'Heavy cavalry',
  ram: 'Ram',
  catapult: 'Catapult',
  noble: 'Noble',
}

function offerCost(offer: TroopOffer) {
  return [
    offer.food > 0 ? `${offer.food} food` : null,
    offer.wood > 0 ? `${offer.wood} wood` : null,
    offer.stone > 0 ? `${offer.stone} stone` : null,
    offer.iron > 0 ? `${offer.iron} iron` : null,
    offer.gold > 0 ? `${offer.gold} gold` : null,
  ].filter((part) => part !== null).join(', ')
}

function benefitText(benefit: BuildingBenefit | null) {
  if (!benefit) return null
  const parts = [
    benefit.outputMultiplier !== null ? `output ${benefit.outputMultiplier / 100}x` : null,
    benefit.storageCapacity !== null ? `cap ${benefit.storageCapacity}` : null,
    benefit.recruitmentSpeed !== null ? `recruitment ${benefit.recruitmentSpeed / 100}x` : null,
    benefit.villagerGrant !== null ? `+${benefit.villagerGrant} villagers` : null,
    benefit.defenseMultiplier !== null ? `defense ${benefit.defenseMultiplier / 100}x` : null,
    benefit.hitPoints !== null ? `${benefit.hitPoints} hit points` : null,
    benefit.detectionRadius !== null ? `radius ${benefit.detectionRadius}` : null,
  ].filter((part) => part !== null)
  return parts.length > 0 ? parts.join(', ') : null
}

function durationText(minutes: number) {
  if (minutes < 1) return 'under a minute'
  const rounded = Math.ceil(minutes)
  const hours = Math.floor(rounded / 60)
  const remainder = rounded % 60
  if (hours === 0) return `${rounded} minutes`
  if (remainder === 0) return `${hours} hours`
  return `${hours} hours ${remainder} minutes`
}

function completionText(project: ConstructionProject, constructionSpeed: number) {
  if (project.assignedWorkers === 0) return 'paused'
  const remainingHours = (project.requiredWorkerHours - project.completedWorkerHours)
    / (project.assignedWorkers * constructionSpeed)
  return durationText(remainingHours * 60)
}

function Game() {
  const { getToken } = useAuth()
  const [health, setHealth] = useState<Health | null>(null)
  const [worlds, setWorlds] = useState<World[]>([])
  const [error, setError] = useState<string | null>(null)
  const [settlements, setSettlements] = useState<Settlement[]>([])
  const [actionError, setActionError] = useState<string | null>(null)

  async function readSettlements(response: Response) {
    if (!response.ok) {
      const body = await response.json() as { error?: string }
      setActionError(body.error ?? `Server responded with ${response.status}`)
      return
    }

    setActionError(null)
    setSettlements(await response.json() as Settlement[])
  }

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
      const body = await response.json() as { error?: string }
      setActionError(body.error ?? `Server responded with ${response.status}`)
      return
    }

    setActionError(null)
    setSettlements(await response.json() as Settlement[])
  }

  async function startProject(worldId: string, settlementId: string, kind: (typeof buildingLevels)[number][0]) {
    const token = await getToken()
    const response = await fetch(`/worlds/${worldId}/settlements/${settlementId}/projects`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ kind }),
    })
    await readSettlements(response)
  }

  async function changeConstructionWorkers(
    worldId: string,
    settlement: Settlement,
    projectId: string,
    change: number,
  ) {
    const project = settlement.projects.find((item) => item.id === projectId)
    if (!project) return
    const assignedWorkers = project.assignedWorkers + change
    if (assignedWorkers < 0 || (change > 0 && settlement.villagers.free === 0)) return

    const token = await getToken()
    const response = await fetch(
      `/worlds/${worldId}/settlements/${settlement.id}/projects/${projectId}/workers`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ assignedWorkers }),
      },
    )
    await readSettlements(response)
  }

  async function setSpeed(worldId: string, speed: number) {
    const token = await getToken()
    const response = await fetch(`/worlds/${worldId}/test-speed`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ speed }),
    })
    await readSettlements(response)
  }

  async function recruit(worldId: string, settlementId: string, kind: TroopKind) {
    const token = await getToken()
    const response = await fetch(`/worlds/${worldId}/settlements/${settlementId}/recruitment`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ kind }),
    })
    await readSettlements(response)
  }

  async function cancelProject(worldId: string, settlementId: string, projectId: string) {
    const token = await getToken()
    const response = await fetch(
      `/worlds/${worldId}/settlements/${settlementId}/projects/${projectId}/cancel`,
      {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      },
    )
    await readSettlements(response)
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
      {actionError && <p>{actionError}</p>}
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
                  <div>Wood: {settlement.wood} / {settlement.warehouseCapacity} — {settlement.productionPerHour.wood} per hour</div>
                  <div>Stone: {settlement.stone} / {settlement.warehouseCapacity} — {settlement.productionPerHour.stone} per hour</div>
                  <div>Iron: {settlement.iron} / {settlement.warehouseCapacity} — {settlement.productionPerHour.iron} per hour</div>
                  <div>Gold: {settlement.gold} — {settlement.productionPerHour.gold} per hour</div>
                  <div>Unmined gold: {settlement.goldReserve}</div>
                  {(Object.entries(settlement.garrison) as [TroopKind, number][])
                    .filter(([, count]) => count > 0)
                    .map(([kind, count]) => (
                      <div key={kind}>{troopLabels[kind]}: {count}</div>
                    ))}
                  <div>
                    Test speed
                    {[1, 10, 100, 1000].map((speed) => (
                      <button key={speed} type="button" onClick={() => setSpeed(world.id, speed)}>{speed}x</button>
                    ))}
                  </div>
                  <div>Resource speed: {settlement.productionSpeed}</div>
                  <div>Construction speed: {settlement.constructionSpeed}</div>
                  {buildingLevels.map(([kind, label]) => {
                    const project = settlement.projects.find((item) => item.kind === kind)
                    const cost = settlement.upgradeCosts[kind]
                    const benefit = benefitText(settlement.benefits[kind])
                    const nextBenefit = benefitText(settlement.nextBenefits[kind])
                    return (
                      <div key={kind}>
                        {label}: {settlement.buildings[kind]}
                        {benefit && <span> — {benefit}</span>}
                        {nextBenefit && <span> — next {nextBenefit}</span>}
                        {cost && (
                          <span> — {cost.wood} wood, {cost.stone} stone, {cost.iron} iron, {cost.workerHours} worker-hours</span>
                        )}
                        {cost && !project && (
                          <button type="button" onClick={() => startProject(world.id, settlement.id, kind)}>Upgrade</button>
                        )}
                        {project && (
                          <>
                            <button type="button" onClick={() => changeConstructionWorkers(world.id, settlement, project.id, -1)}>-</button>
                            workers: {project.assignedWorkers}
                            <button type="button" onClick={() => changeConstructionWorkers(world.id, settlement, project.id, 1)}>+</button>
                            <span> — {completionText(project, settlement.constructionSpeed)}</span>
                            <button type="button" onClick={() => cancelProject(world.id, settlement.id, project.id)}>
                              Cancel ({project.refund.wood} wood, {project.refund.stone} stone, {project.refund.iron} iron)
                            </button>
                          </>
                        )}
                        {settlement.training.filter((order) => order.building === kind).map((order) => (
                          <div key={order.id}>
                            {troopLabels[order.kind]} — {order.status === 'training'
                              ? durationText((order.requiredMinutes - order.elapsedMinutes) / settlement.productionSpeed)
                              : 'queued'}
                          </div>
                        ))}
                        {settlement.troopOffers
                          .filter((offer) => offer.building === kind)
                          .map((offer) => (
                            <div key={offer.kind}>
                              <button type="button" onClick={() => recruit(world.id, settlement.id, offer.kind)}>
                                Recruit {troopLabels[offer.kind]}
                              </button>
                              <span> — {offerCost(offer)} — {durationText(offer.trainingMinutes)} — upkeep {offer.foodUpkeep}</span>
                            </div>
                          ))}
                      </div>
                    )
                  })}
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
