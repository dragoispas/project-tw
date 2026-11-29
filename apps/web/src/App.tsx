import { useEffect, useState, type FormEvent } from 'react'
import { Show, SignInButton, SignOutButton, SignUpButton, UserButton, useAuth } from '@clerk/react'
import type { BattleReport, BuildingBenefit, ConstructionProject, Health, MapSettlement, Settlement, TroopKind, TroopOffer, Unit, UnitCommand, UnitList, World } from '@game/contracts'

export function App() {
  return (
    <main>
      <Show when="signed-out">
        <SignInButton />
        <SignUpButton />
      </Show>
      <Show when="signed-in">
        <header className="account-bar">
          <UserButton />
          <SignOutButton>
            <button type="button" className="logout">Log out</button>
          </SignOutButton>
        </header>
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

function placeLabel(name: string, x: number, y: number) {
  return `${name} (${x}, ${y})`
}

function placeById(id: string | null, fallback: string | null, map: MapSettlement[]) {
  const place = map.find((settlement) => settlement.id === id)
  if (!place) return fallback ?? 'a settlement'
  return placeLabel(place.name, place.x, place.y)
}

function sentBackText(unit: Unit, map: MapSettlement[]) {
  if (unit.attacking || !unit.returnSettlementId) return ''
  return ` If sent back, it goes to ${placeById(unit.returnSettlementId, unit.returnSettlementName, map)}.`
}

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

function granaryRunsOut(food: number, foodPerHour: number) {
  if (foodPerHour >= 0) return 'The granary is not running out.'
  return supplyLasts(food, -foodPerHour).replace('This food lasts', 'The granary runs out in')
}

function supplyLasts(food: number, upkeepPerHour: number) {
  if (upkeepPerHour <= 0) return 'These troops eat no food.'
  if (!Number.isFinite(food) || food <= 0) return 'This food runs out immediately.'
  const totalMinutes = Math.floor(food / upkeepPerHour * 60)
  const days = Math.floor(totalMinutes / (60 * 24))
  const hours = Math.floor(totalMinutes / 60) % 24
  const minutes = totalMinutes % 60
  const parts = [
    days > 0 ? `${days} day${days === 1 ? '' : 's'}` : null,
    hours > 0 ? `${hours} hour${hours === 1 ? '' : 's'}` : null,
    days === 0 && minutes > 0 ? `${minutes} minute${minutes === 1 ? '' : 's'}` : null,
  ].filter((part) => part !== null)
  if (parts.length === 0) return 'This food lasts less than a minute.'
  return `This food lasts ${parts.join(', ')}.`
}

function upkeepPerHour(troops: Partial<Record<TroopKind, number>>, rates: Partial<Record<TroopKind, number>>, productionSpeed: number) {
  const base = (Object.entries(troops) as [TroopKind, number][])
    .reduce((sum, [kind, count]) => sum + (count > 0 ? count * (rates[kind] ?? 0) : 0), 0)
  return base * productionSpeed
}

function CreateUnitForm({
  formId,
  troops,
  rates,
  productionSpeed,
  onSubmit,
}: {
  formId: string
  troops: [TroopKind, number][]
  rates: Partial<Record<TroopKind, number>>
  productionSpeed: number
  onSubmit: (form: HTMLFormElement) => void
}) {
  const [lasts, setLasts] = useState('Choose troops and a food supply.')

  function refresh(form: HTMLFormElement) {
    const data = new FormData(form)
    const selected: Partial<Record<TroopKind, number>> = {}
    for (const [kind] of troops) {
      selected[kind] = Number(data.get(`troop-${kind}`) ?? 0)
    }
    setLasts(supplyLasts(Number(data.get('food') ?? 0), upkeepPerHour(selected, rates, productionSpeed)))
  }

  if (troops.length === 0) return null

  return (
    <form
      className="unit-form"
      method="post"
      action="/units"
      aria-labelledby={`${formId}-heading`}
      onInput={(event) => refresh(event.currentTarget)}
      onSubmit={(event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        onSubmit(event.currentTarget)
      }}
    >
      <h3 id={`${formId}-heading`}>Create a unit</h3>
      <label htmlFor={`${formId}-name`}>
        Name
        <input id={`${formId}-name`} name="name" type="text" required maxLength={40} autoComplete="off" />
      </label>
      {troops.map(([kind, count]) => (
        <label key={kind} htmlFor={`${formId}-${kind}-count`}>
          {troopLabels[kind]} (up to {count})
          <input
            id={`${formId}-${kind}-count`}
            name={`troop-${kind}`}
            type="number"
            inputMode="numeric"
            min={0}
            max={count}
            step={1}
            defaultValue={0}
          />
        </label>
      ))}
      <label htmlFor={`${formId}-food`}>
        Food supply
        <input id={`${formId}-food`} name="food" type="number" inputMode="numeric" min={0} step={1} defaultValue={0} required />
      </label>
      <p>{lasts}</p>
      <button type="submit">Create unit</button>
    </form>
  )
}

function CommandForm({
  formId,
  action,
  stationedSettlementId,
  settlements,
  mapSettlements,
  onSubmit,
}: {
  formId: string
  action: string
  stationedSettlementId: string | null
  settlements: Settlement[]
  mapSettlements: MapSettlement[]
  onSubmit: (form: HTMLFormElement) => void
}) {
  const [order, setOrder] = useState<'support' | 'attack'>('support')
  const standing = mapSettlements.find((candidate) => candidate.id === stationedSettlementId)
  const ownsStanding = settlements.some((home) => home.id === stationedSettlementId)
  const originLabel = ownsStanding && standing
    ? `Origin — ${standing.name} (${standing.x}, ${standing.y})`
    : 'Origin'

  return (
    <form
      className="unit-form"
      method="post"
      action={action}
      aria-labelledby={`${formId}-order-legend`}
      onSubmit={(event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        onSubmit(event.currentTarget)
      }}
    >
      <fieldset>
        <legend id={`${formId}-order-legend`}>Order</legend>
        <input
          id={`${formId}-support`}
          type="radio"
          name="order"
          value="support"
          defaultChecked
          required
          onChange={() => setOrder('support')}
        />
        <label htmlFor={`${formId}-support`}>Support</label>
        <input
          id={`${formId}-attack`}
          type="radio"
          name="order"
          value="attack"
          required
          onChange={() => setOrder('attack')}
        />
        <label htmlFor={`${formId}-attack`}>Attack</label>
      </fieldset>
      <label htmlFor={`${formId}-target`}>
        To
        <select id={`${formId}-target`} name="destinationSettlementId" required>
          <option value="">Choose a settlement</option>
          {mapSettlements
            .filter((candidate) => candidate.id !== stationedSettlementId)
            .map((candidate) => (
              <option key={candidate.id} value={candidate.id}>
                {candidate.name} ({candidate.x}, {candidate.y})
              </option>
            ))}
        </select>
      </label>
      <label htmlFor={`${formId}-return`}>
        Return to
        <select
          id={`${formId}-return`}
          name="returnSettlementId"
          aria-describedby={`${formId}-return-hint`}
        >
          <option value="">{originLabel}</option>
          {settlements
            .filter((home) => home.id !== stationedSettlementId)
            .map((home) => {
            const spot = mapSettlements.find((candidate) => candidate.id === home.id)
            return (
              <option key={home.id} value={home.id}>
                {spot ? `${home.name} (${spot.x}, ${spot.y})` : home.name}
              </option>
            )
          })}
        </select>
      </label>
      <p id={`${formId}-return-hint`}>
        Origin is the settlement this unit is leaving, when you own it. Otherwise it is the settlement the unit last left.
      </p>
      <button type="submit">{order === 'attack' ? 'Send attack' : 'Send support'}</button>
    </form>
  )
}

function RetreatSetting({
  unitId,
  enabled,
  available,
  onChange,
}: {
  unitId: string
  enabled: boolean
  available: boolean
  onChange: (enabled: boolean) => void
}) {
  if (!available) {
    return <p>Retreat stays off because this is the unit's return settlement.</p>
  }
  return (
    <div>
      <input
        id={`${unitId}-retreat-on-attack`}
        type="checkbox"
        checked={enabled}
        onChange={(event) => onChange(event.target.checked)}
      />
      <label htmlFor={`${unitId}-retreat-on-attack`}>Retreat if the station is attacked</label>
    </div>
  )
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

function SettlementMap({
  settlements,
  selectedId,
  onSelect,
}: {
  settlements: MapSettlement[]
  selectedId: string | null
  onSelect: (id: string) => void
}) {
  if (settlements.length === 0) return null

  const minX = Math.min(...settlements.map((settlement) => settlement.x)) - 3
  const maxX = Math.max(...settlements.map((settlement) => settlement.x)) + 3
  const minY = Math.min(...settlements.map((settlement) => settlement.y)) - 3
  const maxY = Math.max(...settlements.map((settlement) => settlement.y)) + 3
  const width = Math.max(1, maxX - minX)
  const height = Math.max(1, maxY - minY)
  const selected = settlements.find((settlement) => settlement.id === selectedId) ?? null

  return (
    <figure className="map-panel">
      <div className="map">
        {settlements.map((settlement) => {
          const kind = settlement.distance === 0
            ? 'is-yours'
            : settlement.ownerUserId
              ? 'is-player'
              : 'is-neutral'
          const status = kind === 'is-yours'
            ? 'your settlement'
            : kind === 'is-player'
              ? 'player settlement'
              : 'neutral settlement'
          return (
            <button
              key={settlement.id}
              type="button"
              className={`map-dot ${kind}`}
              style={{
                left: `${((settlement.x - minX) / width) * 100}%`,
                top: `${((maxY - settlement.y) / height) * 100}%`,
              }}
              aria-pressed={settlement.id === selectedId}
              aria-label={`${settlement.name}, ${status}, ${settlement.x}, ${settlement.y}`}
              onClick={() => onSelect(settlement.id)}
            />
          )
        })}
      </div>
      <ul className="map-legend" role="list" aria-label="Map symbols">
        <li><span className="map-swatch is-yours" aria-hidden="true" /> Yours</li>
        <li><span className="map-swatch is-player" aria-hidden="true" /> Player</li>
        <li><span className="map-swatch" aria-hidden="true" /> Neutral</li>
      </ul>
      <figcaption>
        {selected
          ? `${selected.name}: ${selected.x}, ${selected.y}${selected.ownerUserId ? '' : ' — neutral'}${selected.distance === 0 ? ' — your settlement' : ` — ${selected.distance} away`}`
          : 'Select a settlement.'}
      </figcaption>
    </figure>
  )
}

function Game() {
  const { getToken } = useAuth()
  const [health, setHealth] = useState<Health | null>(null)
  const [worlds, setWorlds] = useState<World[]>([])
  const [error, setError] = useState<string | null>(null)
  const [settlements, setSettlements] = useState<Settlement[]>([])
  const [units, setUnits] = useState<Unit[]>([])
  const [incoming, setIncoming] = useState<Unit[]>([])
  const [hosted, setHosted] = useState<Unit[]>([])
  const [reports, setReports] = useState<BattleReport[]>([])
  const [mapSettlements, setMapSettlements] = useState<MapSettlement[]>([])
  const [selectedMapId, setSelectedMapId] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [orderNotice, setOrderNotice] = useState<{ unitId: string, tone: 'ok' | 'error', text: string } | null>(null)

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

      const world = loadedWorlds[0]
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
  }, [getToken])

  if (error) return <p>Server unavailable: {error}</p>
  if (!health) return <p>Checking server...</p>

  return (
    <>
      <p>Server status: {health.status}</p>
      {actionError && <p role="status">{actionError}</p>}
      {worlds[0] && <h1>{worlds[0].name}</h1>}
      <SettlementMap
        settlements={mapSettlements}
        selectedId={selectedMapId}
        onSelect={setSelectedMapId}
      />
      {reports.length > 0 && (
        <section aria-labelledby="reports-heading">
          <h2 id="reports-heading">Battle reports</h2>
          <ul>
            {reports.map((report) => (
              <li key={report.id}>
                <strong>{report.unitName}</strong> — you were the {report.youAre}. {report.winner === 'attacker' ? 'Attackers won.' : 'Defenders held.'}
                {report.captured ? ' The settlement was captured.' : ''}
                <pre>{report.summary}</pre>
              </li>
            ))}
          </ul>
        </section>
      )}
      {incoming.length > 0 && (
        <section aria-labelledby="incoming-heading">
          <h2 id="incoming-heading">Incoming units</h2>
          <ul>
            {incoming.map((unit) => (
              <li key={unit.id}>
                <article className="unit-card">
                  <h3>{unit.attacking ? 'Incoming attack' : 'Incoming support'}: {unit.name}</h3>
                  <p>
                    {unit.attacking ? 'Attacking' : 'Coming to'} {placeById(unit.destinationSettlementId, unit.destinationName, mapSettlements)}.
                    {unit.arrivesAt && ` Arrives ${new Date(unit.arrivesAt).toLocaleString()}.`}
                    {unit.distance !== null && ` Distance ${unit.distance.toFixed(1)}.`}
                    {sentBackText(unit, mapSettlements)}
                    {unit.retreatOnAttack && !unit.attacking && ' It retreats if the settlement is attacked.'}
                  </p>
                </article>
              </li>
            ))}
          </ul>
        </section>
      )}
      {worlds[0] && (orderNotice?.tone === 'ok' || units.some((unit) => unit.travelling)) && (
        <section aria-labelledby="travelling-heading">
          <h2 id="travelling-heading">Units on the road</h2>
          {orderNotice?.tone === 'ok' && <p role="status" className="notice">{orderNotice.text}</p>}
          <ul>
            {units.filter((unit) => unit.travelling).map((unit) => (
              <li key={unit.id}>
                <article className="unit-card">
                  <h3>{unit.returning ? 'Retreat' : unit.attacking ? 'Attack' : 'Support'}: {unit.name}</h3>
                  <p>
                    {unit.returning ? 'Retreating to' : unit.attacking ? 'Attacking' : 'Supporting'} {placeById(unit.destinationSettlementId, unit.destinationName, mapSettlements)}.
                    {unit.arrivesAt && ` Arrives ${new Date(unit.arrivesAt).toLocaleString()}.`}
                    {unit.distance !== null && ` Distance ${unit.distance.toFixed(1)}.`}
                    {sentBackText(unit, mapSettlements)}
                  </p>
                  <RetreatSetting
                    unitId={unit.id}
                    enabled={unit.retreatOnAttack}
                    available={unit.canRetreatOnAttack}
                    onChange={(enabled) => setRetreatOnAttack(worlds[0].id, unit.id, enabled)}
                  />
                  {!unit.returning && (
                    <button type="button" onClick={() => retreatTroopUnit(worlds[0].id, unit.id)}>Retreat</button>
                  )}
                </article>
              </li>
            ))}
          </ul>
        </section>
      )}
      {worlds[0] && units.some((unit) => unit.stationedSettlementId && !settlements.some((settlement) => settlement.id === unit.stationedSettlementId)) && (
        <section aria-labelledby="away-heading">
          <h2 id="away-heading">Units away</h2>
          <ul>
            {units.filter((unit) => unit.stationedSettlementId && !settlements.some((settlement) => settlement.id === unit.stationedSettlementId)).map((unit) => {
              const rates = Object.fromEntries((settlements[0]?.troopOffers ?? []).map((offer) => [offer.kind, offer.foodUpkeep]))
              const speed = settlements[0]?.productionSpeed ?? 1
              return (
              <li key={unit.id}>
                <article className="unit-card">
                  <h3>{unit.name}</h3>
                  <p>
                    Stationed at {placeById(unit.stationedSettlementId, unit.stationedName, mapSettlements)}. Food {unit.foodSupply}.
                    {unit.housed ? ' The settlement is feeding it.' : ` ${supplyLasts(unit.foodSupply, upkeepPerHour(unit.troops, rates, speed))}`}
                    {sentBackText(unit, mapSettlements)}
                  </p>
                  {orderNotice?.unitId === unit.id && orderNotice.tone === 'error' && (
                    <p role="alert" className="notice notice-error">{orderNotice.text}</p>
                  )}
                  <RetreatSetting
                  unitId={unit.id}
                  enabled={unit.retreatOnAttack}
                  available={unit.canRetreatOnAttack}
                  onChange={(enabled) => setRetreatOnAttack(worlds[0].id, unit.id, enabled)}
                />
                <CommandForm
                  formId={`${unit.id}-away`}
                  action={`/worlds/${worlds[0].id}/units/${unit.id}/command`}
                  stationedSettlementId={unit.stationedSettlementId}
                  settlements={settlements}
                  mapSettlements={mapSettlements}
                  onSubmit={(form) => commandTroopUnit(worlds[0].id, unit.id, form)}
                />
                </article>
              </li>
              )
            })}
          </ul>
        </section>
      )}
      <ul>
        {worlds.map((world) => (
          <li key={world.id}>
            <ul>
              {settlements.map((settlement) => {
                const spot = mapSettlements.find((candidate) => candidate.id === settlement.id)
                const settlementTitle = spot ? placeLabel(settlement.name, spot.x, spot.y) : settlement.name
                return (
                <li key={settlement.id}>
                  <h2>{settlementTitle}</h2>
                  <details className="settlement-extra">
                    <summary>Resources</summary>
                    <div>Villagers: {settlement.villagers.total}</div>
                    <div>Free villagers: {settlement.villagers.free}</div>
                    <div>Food: {settlement.food} / {settlement.granaryCapacity}</div>
                    <div>Food per hour: {settlement.foodPerHour}</div>
                    <div>Wood: {settlement.wood} / {settlement.warehouseCapacity} — {settlement.productionPerHour.wood} per hour</div>
                    <div>Stone: {settlement.stone} / {settlement.warehouseCapacity} — {settlement.productionPerHour.stone} per hour</div>
                    <div>Iron: {settlement.iron} / {settlement.warehouseCapacity} — {settlement.productionPerHour.iron} per hour</div>
                    <div>Gold: {settlement.gold} — {settlement.productionPerHour.gold} per hour</div>
                    <div>Unmined gold: {settlement.goldReserve}</div>
                  </details>
                  <h3>Garrison</h3>
                  {(Object.entries(settlement.garrison) as [TroopKind, number][])
                    .filter(([, count]) => count > 0)
                    .map(([kind, count]) => (
                      <div key={kind}>{troopLabels[kind]}: {count}</div>
                    ))}
                  <h3>Units</h3>
                  {[
                    ...units.filter((unit) => unit.stationedSettlementId === settlement.id),
                    ...hosted.filter((unit) => unit.stationedSettlementId === settlement.id),
                  ].map((unit) => {
                    const guest = hosted.some((visitor) => visitor.id === unit.id)
                    const rates = Object.fromEntries(settlement.troopOffers.map((offer) => [offer.kind, offer.foodUpkeep]))
                    const troopList = (Object.entries(unit.troops) as [TroopKind, number][])
                      .filter(([, count]) => count > 0)
                      .map(([kind, count]) => `${count} ${troopLabels[kind]}`)
                      .join(', ')
                    return (
                      <article key={unit.id} className="unit-card">
                        <h4>{unit.name}</h4>
                        <p>
                          {guest ? 'Guest unit' : 'Your unit'} at {settlementTitle}. {troopList || 'No troops'}. Food {unit.foodSupply}.
                          {unit.housed
                            ? ` Housed, supply sealed. ${granaryRunsOut(settlement.food, settlement.foodPerHour)}`
                            : ` ${supplyLasts(unit.foodSupply, upkeepPerHour(unit.troops, rates, settlement.productionSpeed))}`}
                          {sentBackText(unit, mapSettlements)}
                        </p>
                        {orderNotice?.unitId === unit.id && orderNotice.tone === 'error' && (
                          <p role="alert" className="notice notice-error">{orderNotice.text}</p>
                        )}
                        <div>
                          <input
                            id={`${unit.id}-house`}
                            type="checkbox"
                            checked={unit.housed}
                            onChange={(event) => setHousing(world.id, unit.id, event.target.checked)}
                          />
                          <label htmlFor={`${unit.id}-house`}>House this unit</label>
                        </div>
                        {!unit.housed && (
                          <p>
                            Housing adds {upkeepPerHour(unit.troops, rates, settlement.productionSpeed)} food per hour.
                            {' '}
                            {granaryRunsOut(settlement.food, settlement.foodPerHour - upkeepPerHour(unit.troops, rates, settlement.productionSpeed))}
                          </p>
                        )}
                        <form
                          className="unit-form"
                          method="post"
                          action={`/worlds/${world.id}/units/${unit.id}/supply`}
                          onSubmit={(event: FormEvent<HTMLFormElement>) => {
                            event.preventDefault()
                            const amount = Number(new FormData(event.currentTarget).get('food') ?? 0)
                            addUnitFood(world.id, unit.id, amount)
                          }}
                        >
                          <label htmlFor={`${unit.id}-food`}>
                            Food from the granary
                            <input id={`${unit.id}-food`} name="food" type="number" inputMode="numeric" min={1} step={1} required />
                          </label>
                          <button type="submit">Add food</button>
                        </form>
                        {guest && (
                          <p>
                            {unit.retreatOnAttack
                              ? 'This unit retreats if the settlement is attacked.'
                              : 'This unit fights if the settlement is attacked.'}
                          </p>
                        )}
                        {guest && (
                          <button type="button" onClick={() => dismissTroopUnit(world.id, unit.id)}>Send back</button>
                        )}
                        {!guest && (
                          <>
                            <RetreatSetting
                              unitId={unit.id}
                              enabled={unit.retreatOnAttack}
                              available={unit.canRetreatOnAttack}
                              onChange={(enabled) => setRetreatOnAttack(world.id, unit.id, enabled)}
                            />
                            <CommandForm
                              formId={unit.id}
                              action={`/worlds/${world.id}/units/${unit.id}/command`}
                              stationedSettlementId={unit.stationedSettlementId}
                              settlements={settlements}
                              mapSettlements={mapSettlements}
                              onSubmit={(form) => commandTroopUnit(world.id, unit.id, form)}
                            />
                            <button type="button" onClick={() => dissolveTroopUnit(world.id, unit)}>Dissolve</button>
                          </>
                        )}
                      </article>
                    )
                  })}
                  <CreateUnitForm
                    formId={settlement.id}
                    troops={(Object.entries(settlement.garrison) as [TroopKind, number][]).filter(([, count]) => count > 0)}
                    rates={Object.fromEntries(settlement.troopOffers.map((offer) => [offer.kind, offer.foodUpkeep]))}
                    productionSpeed={settlement.productionSpeed}
                    onSubmit={(form) => createTroopUnit(world.id, settlement.id, form)}
                  />
                  <details className="settlement-extra">
                    <summary>Test speed</summary>
                    <div>
                      Test speed
                      {[1, 10, 100, 1000].map((speed) => (
                        <button key={speed} type="button" onClick={() => setSpeed(world.id, speed)}>{speed}x</button>
                      ))}
                    </div>
                    <div>Resource speed: {settlement.productionSpeed}</div>
                    <div>Construction speed: {settlement.constructionSpeed}</div>
                  </details>
                  <details className="settlement-extra">
                    <summary>Buildings</summary>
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
                  </details>
                  <details className="settlement-extra">
                    <summary>Villagers</summary>
                    {villagerJobs.map(([job, label]) => (
                      <div key={job}>
                        <button type="button" onClick={() => moveVillager(world.id, settlement, job, -1)}>-</button>
                        {label} villagers: {settlement.villagers[job]}
                        <button type="button" onClick={() => moveVillager(world.id, settlement, job, 1)}>+</button>
                      </div>
                    ))}
                  </details>
                </li>
                )
              })}
            </ul>
          </li>
        ))}
      </ul>
    </>
  )
}
