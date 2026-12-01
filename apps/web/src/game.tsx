import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { useAuth } from '@clerk/react'
import type { BattleReport, Health, MapSettlement, Settlement, TroopKind, Unit, UnitCommand, UnitList, World } from '@game/contracts'
import { buildingLevels, villagerJobs } from './pieces.js'

type OrderNotice = { unitId: string, tone: 'ok' | 'error', text: string }

type GameValue = {
  health: Health | null
  error: string | null
  worlds: World[]
  world: World | null
  chooseWorld: (worldId: string) => void
  settlements: Settlement[]
  units: Unit[]
  incoming: Unit[]
  hosted: Unit[]
  reports: BattleReport[]
  mapSettlements: MapSettlement[]
  selectedMapId: string | null
  setSelectedMapId: (id: string | null) => void
  actionError: string | null
  orderNotice: OrderNotice | null
  createTroopUnit: (worldId: string, settlementId: string, form: HTMLFormElement) => Promise<void>
  dissolveTroopUnit: (worldId: string, unit: Unit) => Promise<void>
  addUnitFood: (worldId: string, unitId: string, food: number) => Promise<void>
  setHousing: (worldId: string, unitId: string, housed: boolean) => Promise<void>
  commandTroopUnit: (worldId: string, unitId: string, form: HTMLFormElement) => Promise<void>
  setRetreatOnAttack: (worldId: string, unitId: string, retreatOnAttack: boolean) => Promise<void>
  retreatTroopUnit: (worldId: string, unitId: string) => Promise<void>
  dismissTroopUnit: (worldId: string, unitId: string) => Promise<void>
  moveVillager: (worldId: string, settlement: Settlement, job: (typeof villagerJobs)[number][0], change: number) => Promise<void>
  startProject: (worldId: string, settlementId: string, kind: (typeof buildingLevels)[number][0]) => Promise<void>
  changeConstructionWorkers: (worldId: string, settlement: Settlement, projectId: string, change: number) => Promise<void>
  setSpeed: (worldId: string, speed: number) => Promise<void>
  recruit: (worldId: string, settlementId: string, kind: TroopKind) => Promise<void>
  cancelProject: (worldId: string, settlementId: string, projectId: string) => Promise<void>
}

const GameContext = createContext<GameValue | null>(null)

export function useGame() {
  const value = useContext(GameContext)
  if (!value) throw new Error('Game data is missing')
  return value
}

export function GameProvider({ children }: { children: ReactNode }) {
  const { getToken } = useAuth()
  const [health, setHealth] = useState<Health | null>(null)
  const [worlds, setWorlds] = useState<World[]>([])
  const [chosenWorldId, setChosenWorldId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [settlements, setSettlements] = useState<Settlement[]>([])
  const [units, setUnits] = useState<Unit[]>([])
  const [incoming, setIncoming] = useState<Unit[]>([])
  const [hosted, setHosted] = useState<Unit[]>([])
  const [reports, setReports] = useState<BattleReport[]>([])
  const [mapSettlements, setMapSettlements] = useState<MapSettlement[]>([])
  const [selectedMapId, setSelectedMapId] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [orderNotice, setOrderNotice] = useState<OrderNotice | null>(null)
  const world = worlds.find((item) => item.id === chosenWorldId) ?? worlds[0] ?? null

  async function readSettlements(response: Response) {
    if (!response.ok) {
      const body = await response.json() as { error?: string }
      setActionError(body.error ?? `Server responded with ${response.status}`)
      return
    }

    setActionError(null)
    setSettlements(await response.json() as Settlement[])
  }

  async function readUnitList(worldId: string, body: UnitList) {
    setUnits(body.units)
    setIncoming(body.incoming)
    setHosted(body.hosted)
    const token = await getToken()
    const response = await fetch(`/worlds/${worldId}/reports`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    if (response.ok) setReports(await response.json() as BattleReport[])
  }

  async function createTroopUnit(worldId: string, settlementId: string, form: HTMLFormElement) {
    const data = new FormData(form)
    const troops: Partial<Record<TroopKind, number>> = {}
    for (const [key, value] of data.entries()) {
      if (!key.startsWith('troop-') || typeof value !== 'string') continue
      const count = Number(value)
      if (count > 0) troops[key.slice('troop-'.length) as TroopKind] = count
    }

    const token = await getToken()
    const response = await fetch(`/worlds/${worldId}/units`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        settlementId,
        name: String(data.get('name') ?? ''),
        food: Number(data.get('food') ?? 0),
        troops,
      }),
    })
    if (!response.ok) {
      const body = await response.json() as { error?: string }
      setActionError(body.error ?? `Server responded with ${response.status}`)
      return
    }
    await readUnitList(worldId, await response.json() as UnitList)
    form.reset()
    const settlementsResponse = await fetch(`/worlds/${worldId}/settlements`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    await readSettlements(settlementsResponse)
  }

  async function dissolveTroopUnit(worldId: string, unit: Unit) {
    const troops = Object.fromEntries(
      (Object.entries(unit.troops) as [TroopKind, number][]).filter(([, count]) => count > 0),
    )
    const token = await getToken()
    const response = await fetch(`/worlds/${worldId}/units/${unit.id}/dissolve`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ troops, food: unit.foodSupply }),
    })
    if (!response.ok) {
      const body = await response.json() as { error?: string }
      setActionError(body.error ?? `Server responded with ${response.status}`)
      return
    }
    await readUnitList(worldId, await response.json() as UnitList)
    const settlementsResponse = await fetch(`/worlds/${worldId}/settlements`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    await readSettlements(settlementsResponse)
  }

  async function addUnitFood(worldId: string, unitId: string, food: number) {
    const token = await getToken()
    const response = await fetch(`/worlds/${worldId}/units/${unitId}/supply`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ food }),
    })
    if (!response.ok) {
      const body = await response.json() as { error?: string }
      setActionError(body.error ?? `Server responded with ${response.status}`)
      return
    }
    await readUnitList(worldId, await response.json() as UnitList)
    const settlementsResponse = await fetch(`/worlds/${worldId}/settlements`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    await readSettlements(settlementsResponse)
  }

  async function setHousing(worldId: string, unitId: string, housed: boolean) {
    const token = await getToken()
    const response = await fetch(`/worlds/${worldId}/units/${unitId}/housing`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ housed }),
    })
    if (!response.ok) {
      const body = await response.json() as { error?: string }
      setActionError(body.error ?? `Server responded with ${response.status}`)
      return
    }
    await readUnitList(worldId, await response.json() as UnitList)
    const settlementsResponse = await fetch(`/worlds/${worldId}/settlements`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    await readSettlements(settlementsResponse)
  }

  async function commandTroopUnit(worldId: string, unitId: string, form: HTMLFormElement) {
    const token = await getToken()
    const formData = new FormData(form)
    const order = String(formData.get('order') ?? '')
    if (order !== 'support' && order !== 'attack') {
      setOrderNotice({ unitId, tone: 'error', text: 'Choose support or attack' })
      return
    }
    const returnSettlementId = String(formData.get('returnSettlementId') ?? '')
    const command: UnitCommand = {
      order,
      destinationSettlementId: String(formData.get('destinationSettlementId') ?? ''),
      returnSettlementId: returnSettlementId === '' ? null : returnSettlementId,
    }
    const response = await fetch(`/worlds/${worldId}/units/${unitId}/command`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(command),
    })
    if (!response.ok) {
      const failed = await response.json() as { error?: string }
      setOrderNotice({ unitId, tone: 'error', text: failed.error ?? `Server responded with ${response.status}` })
      return
    }
    setActionError(null)
    const list = await response.json() as UnitList
    await readUnitList(worldId, list)
    const place = mapSettlements.find((candidate) => candidate.id === command.destinationSettlementId)
    const placeName = place ? `${place.name} (${place.x}, ${place.y})` : 'the chosen settlement'
    const sent = list.units.find((unit) => unit.id === unitId)
    const arrival = sent?.arrivesAt ? ` Arrives ${new Date(sent.arrivesAt).toLocaleString()}.` : ''
    setOrderNotice({
      unitId,
      tone: 'ok',
      text: order === 'attack'
        ? `Attack sent to ${placeName}.${arrival} It is listed under Units on the road.`
        : `Support sent to ${placeName}.${arrival} It is listed under Units on the road.`,
    })
  }

  async function setRetreatOnAttack(worldId: string, unitId: string, retreatOnAttack: boolean) {
    const token = await getToken()
    const response = await fetch(`/worlds/${worldId}/units/${unitId}/retreat-on-attack`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ retreatOnAttack }),
    })
    if (!response.ok) {
      const body = await response.json() as { error?: string }
      setActionError(body.error ?? `Server responded with ${response.status}`)
      return
    }
    setActionError(null)
    await readUnitList(worldId, await response.json() as UnitList)
  }

  async function retreatTroopUnit(worldId: string, unitId: string) {
    const token = await getToken()
    const response = await fetch(`/worlds/${worldId}/units/${unitId}/retreat`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    })
    if (!response.ok) {
      const body = await response.json() as { error?: string }
      setActionError(body.error ?? `Server responded with ${response.status}`)
      return
    }
    await readUnitList(worldId, await response.json() as UnitList)
  }

  async function dismissTroopUnit(worldId: string, unitId: string) {
    const token = await getToken()
    const response = await fetch(`/worlds/${worldId}/units/${unitId}/dismiss`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    })
    if (!response.ok) {
      const body = await response.json() as { error?: string }
      setActionError(body.error ?? `Server responded with ${response.status}`)
      return
    }
    await readUnitList(worldId, await response.json() as UnitList)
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

      const world = loadedWorlds.find((item) => item.id === chosenWorldId) ?? loadedWorlds[0]
      if (!world) return

      const settlementsResponse = await fetch(`/worlds/${world.id}/settlements`, { headers })
      if (!settlementsResponse.ok) {
        throw new Error(`Server responded with ${settlementsResponse.status}`)
      }
      const loadedSettlements = await settlementsResponse.json() as Settlement[]
      if (ignore) return
      setSettlements(loadedSettlements)

      const mapResponse = await fetch(`/worlds/${world.id}/map`, { headers })
      if (!mapResponse.ok) {
        throw new Error(`Server responded with ${mapResponse.status}`)
      }
      const loadedMap = await mapResponse.json() as MapSettlement[]
      if (ignore) return
      setMapSettlements(loadedMap)

      const unitsResponse = await fetch(`/worlds/${world.id}/units`, { headers })
      if (!unitsResponse.ok) {
        throw new Error(`Server responded with ${unitsResponse.status}`)
      }
      const loadedUnits = await unitsResponse.json() as UnitList
      if (!ignore) {
        setUnits(loadedUnits.units)
        setIncoming(loadedUnits.incoming)
        setHosted(loadedUnits.hosted)
      }
      const reportsResponse = await fetch(`/worlds/${world.id}/reports`, { headers })
      if (reportsResponse.ok) {
        const loadedReports = await reportsResponse.json() as BattleReport[]
        if (!ignore) setReports(loadedReports)
      }
    }

    load().catch((caught: unknown) => {
      if (ignore) return
      const message = caught instanceof Error ? caught.message : 'Unknown error'
      setError(message)
    })

    return () => {
      ignore = true
    }
  }, [getToken, chosenWorldId])

  if (error) return <p>Server unavailable: {error}</p>
  if (!health) return <p>Checking server...</p>

  return (
    <GameContext.Provider value={{
      health,
      error,
      worlds,
      world,
      chooseWorld: setChosenWorldId,
      settlements,
      units,
      incoming,
      hosted,
      reports,
      mapSettlements,
      selectedMapId,
      setSelectedMapId,
      actionError,
      orderNotice,
      createTroopUnit,
      dissolveTroopUnit,
      addUnitFood,
      setHousing,
      commandTroopUnit,
      setRetreatOnAttack,
      retreatTroopUnit,
      dismissTroopUnit,
      moveVillager,
      startProject,
      changeConstructionWorkers,
      setSpeed,
      recruit,
      cancelProject,
    }}
    >
      {children}
    </GameContext.Provider>
  )
}
