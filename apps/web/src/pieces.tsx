import { useState, type FormEvent } from 'react'
import type { BuildingBenefit, ConstructionProject, MapSettlement, Settlement, TroopKind, TroopOffer, Unit } from '@game/contracts'

export const buildingLevels = [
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

export const villagerJobs = [
  ['food', 'Food'],
  ['wood', 'Wood'],
  ['stone', 'Stone'],
  ['iron', 'Iron'],
  ['gold', 'Gold'],
] as const

export function placeLabel(name: string, x: number, y: number) {
  return `${name} (${x}, ${y})`
}

export function placeById(id: string | null, fallback: string | null, map: MapSettlement[]) {
  const place = map.find((settlement) => settlement.id === id)
  if (!place) return fallback ?? 'a settlement'
  return placeLabel(place.name, place.x, place.y)
}

export function sentBackText(unit: Unit, map: MapSettlement[]) {
  if (unit.attacking || !unit.returnSettlementId) return ''
  return ` If sent back, it goes to ${placeById(unit.returnSettlementId, unit.returnSettlementName, map)}.`
}

export const troopLabels: Record<TroopKind, string> = {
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

export function granaryRunsOut(food: number, foodPerHour: number) {
  if (foodPerHour >= 0) return 'The granary is not running out.'
  return supplyLasts(food, -foodPerHour).replace('This food lasts', 'The granary runs out in')
}

export function supplyLasts(food: number, upkeepPerHour: number) {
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

export function upkeepPerHour(troops: Partial<Record<TroopKind, number>>, rates: Partial<Record<TroopKind, number>>, productionSpeed: number) {
  const base = (Object.entries(troops) as [TroopKind, number][])
    .reduce((sum, [kind, count]) => sum + (count > 0 ? count * (rates[kind] ?? 0) : 0), 0)
  return base * productionSpeed
}

export function CreateUnitForm({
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

export function CommandForm({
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

export function RetreatSetting({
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

export function offerCost(offer: TroopOffer) {
  return [
    offer.food > 0 ? `${offer.food} food` : null,
    offer.wood > 0 ? `${offer.wood} wood` : null,
    offer.stone > 0 ? `${offer.stone} stone` : null,
    offer.iron > 0 ? `${offer.iron} iron` : null,
    offer.gold > 0 ? `${offer.gold} gold` : null,
  ].filter((part) => part !== null).join(', ')
}

export function benefitText(benefit: BuildingBenefit | null) {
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

export function durationText(minutes: number) {
  if (minutes < 1) return 'under a minute'
  const rounded = Math.ceil(minutes)
  const hours = Math.floor(rounded / 60)
  const remainder = rounded % 60
  if (hours === 0) return `${rounded} minutes`
  if (remainder === 0) return `${hours} hours`
  return `${hours} hours ${remainder} minutes`
}

export function completionText(project: ConstructionProject, constructionSpeed: number) {
  if (project.assignedWorkers === 0) return 'paused'
  const remainingHours = (project.requiredWorkerHours - project.completedWorkerHours)
    / (project.assignedWorkers * constructionSpeed)
  return durationText(remainingHours * 60)
}

export function SettlementMap({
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
