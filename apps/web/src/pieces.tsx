import { useState, type FormEvent, type ReactNode } from 'react'
import type { BuildingBenefit, ConstructionProject, MapSettlement, Settlement, TroopKind, TroopOffer, Unit } from '@game/contracts'
import { Button } from './components/ui/buttons/button.js'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './components/ui/selection/select.js'
import { Field, FieldDescription, FieldLabel, FieldLegend, FieldSet } from './components/ui/inputs/field.js'
import { Input } from './components/ui/inputs/input.js'

export const buildingLevels = [
  ['headquarters', 'Headquarters'],
  ['warehouse', 'Warehouse'],
  ['granary', 'Granary'],
  ['farm', 'Farm'],
  ['lumber', 'Lumber'],
  ['quarry', 'Quarry'],
  ['ironMine', 'Iron mine'],
  ['barracks', 'Barracks'],
  ['archeryRange', 'Archery range'],
  ['stable', 'Stable'],
  ['siegeWorkshop', 'Siege workshop'],
] as const

export const villagerJobs = [
  ['food', 'Food'],
  ['wood', 'Wood'],
  ['stone', 'Stone'],
  ['iron', 'Iron'],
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
  if (!unit.returnSettlementId) return ''
  return ` If sent back, it goes to ${placeById(unit.returnSettlementId, unit.returnSettlementName, map)}.`
}

export const troopLabels: Record<TroopKind, string> = {
  spearman: 'Spearman',
  swordsman: 'Swordsman',
  archer: 'Archer',
  lightCavalry: 'Light cavalry',
  heavyCavalry: 'Heavy cavalry',
  ram: 'Ram',
  catapult: 'Catapult',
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
      className="flex max-w-xs flex-col gap-3"
      method="post"
      action="/units"
      aria-labelledby={`${formId}-heading`}
      onInput={(event) => refresh(event.currentTarget)}
      onSubmit={(event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        onSubmit(event.currentTarget)
      }}
    >
      <FieldSet className="gap-3">
        <FieldLegend id={`${formId}-heading`}>Create a unit</FieldLegend>
        <Field className="gap-1">
          <FieldLabel htmlFor={`${formId}-name`}>Name</FieldLabel>
          <Input id={`${formId}-name`} name="name" type="text" required maxLength={40} autoComplete="off" />
        </Field>
        <FieldSet className="gap-2">
          <FieldLegend variant="label">Troops</FieldLegend>
          {troops.map(([kind, count]) => (
            <Field key={kind} orientation="horizontal" className="gap-2">
              <FieldLabel htmlFor={`${formId}-${kind}-count`} className="w-auto">
                {troopLabels[kind]} (up to {count})
              </FieldLabel>
              <Input
                id={`${formId}-${kind}-count`}
                name={`troop-${kind}`}
                type="number"
                inputMode="numeric"
                min={0}
                max={count}
                step={1}
                defaultValue={0}
                className="w-16"
              />
            </Field>
          ))}
        </FieldSet>
        <Field className="gap-1">
          <FieldLabel htmlFor={`${formId}-food`}>Food supply</FieldLabel>
          <Input
            id={`${formId}-food`}
            name="food"
            type="number"
            inputMode="numeric"
            min={0}
            step={1}
            defaultValue={0}
            required
            aria-describedby={`${formId}-food-hint`}
          />
          <FieldDescription id={`${formId}-food-hint`}>{lasts}</FieldDescription>
        </Field>
        <Button type="submit" size="sm" className="w-fit">Create unit</Button>
      </FieldSet>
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
  actions,
}: {
  formId: string
  action: string
  stationedSettlementId: string | null
  settlements: Settlement[]
  mapSettlements: MapSettlement[]
  onSubmit: (form: HTMLFormElement) => void
  actions?: ReactNode
}) {
  const standing = mapSettlements.find((candidate) => candidate.id === stationedSettlementId)
  const ownsStanding = settlements.some((home) => home.id === stationedSettlementId)
  const originLabel = ownsStanding && standing
    ? `Origin — ${standing.name} (${standing.x}, ${standing.y})`
    : 'Origin'
  const returnChoices = [
    { value: 'origin', label: originLabel },
    ...settlements
      .filter((home) => home.id !== stationedSettlementId)
      .map((home) => {
        const spot = mapSettlements.find((candidate) => candidate.id === home.id)
        return {
          value: home.id,
          label: spot ? `${home.name} (${spot.x}, ${spot.y})` : home.name,
        }
      }),
  ]
  const destinations = mapSettlements
    .filter((candidate) => candidate.id !== stationedSettlementId)
    .map((candidate) => ({
      value: candidate.id,
      label: `${candidate.name} (${candidate.x}, ${candidate.y})`,
    }))

  return (
    <form
      className="unit-commands"
      method="post"
      action={action}
      aria-labelledby={`${formId}-send`}
      onSubmit={(event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        onSubmit(event.currentTarget)
      }}
    >
      <input type="hidden" name="order" value="support" />
      <div className="unit-line">
        <label htmlFor={`${formId}-return`}>Return to</label>
        <Select
          name="returnSettlementId"
          defaultValue="origin"
          items={returnChoices}
          itemToStringValue={(value) => value === 'origin' ? '' : value}
        >
          <SelectTrigger id={`${formId}-return`} size="sm" aria-describedby={`${formId}-return-hint`}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="unit-select-menu">
            {returnChoices.map((choice) => (
              <SelectItem key={choice.value} value={choice.value}>{choice.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <span id={`${formId}-return-hint`} className="sr-only">
          Origin is the settlement this unit is leaving, when you own it. Otherwise it is the settlement the unit last left.
        </span>
      </div>
      <div className="unit-line">
        <label htmlFor={`${formId}-target`}>Send to</label>
        <Select name="destinationSettlementId" required items={destinations}>
          <SelectTrigger id={`${formId}-target`} size="sm">
            <SelectValue placeholder="Choose a settlement" />
          </SelectTrigger>
          <SelectContent className="unit-select-menu">
            {destinations.map((choice) => (
              <SelectItem key={choice.value} value={choice.value}>{choice.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button id={`${formId}-send`} type="submit" size="sm">Send support</Button>
        {actions}
      </div>
    </form>
  )
}

export function offerCost(offer: TroopOffer) {
  return [
    offer.food > 0 ? `${offer.food} food` : null,
    offer.wood > 0 ? `${offer.wood} wood` : null,
    offer.stone > 0 ? `${offer.stone} stone` : null,
    offer.iron > 0 ? `${offer.iron} iron` : null,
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

const hexStep = 52

function hexCenter(x: number, y: number) {
  return {
    cx: hexStep * (x + y / 2),
    cy: hexStep * y * Math.sqrt(3) / 2,
  }
}

function hexPoints(cx: number, cy: number) {
  const radius = hexStep / Math.sqrt(3)
  return Array.from({ length: 6 }, (_, index) => {
    const angle = Math.PI / 3 * index + Math.PI / 6
    return `${cx + radius * Math.cos(angle)},${cy + radius * Math.sin(angle)}`
  }).join(' ')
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

  const minX = Math.min(...settlements.map((settlement) => settlement.x)) - 1
  const maxX = Math.max(...settlements.map((settlement) => settlement.x)) + 1
  const minY = Math.min(...settlements.map((settlement) => settlement.y)) - 1
  const maxY = Math.max(...settlements.map((settlement) => settlement.y)) + 1
  const cells: { x: number, y: number, settlement: MapSettlement | null }[] = []
  for (let y = minY; y <= maxY; y += 1) {
    for (let x = minX; x <= maxX; x += 1) {
      cells.push({
        x,
        y,
        settlement: settlements.find((settlement) => settlement.x === x && settlement.y === y) ?? null,
      })
    }
  }
  const radius = hexStep / Math.sqrt(3)
  const centers = cells.map((cell) => hexCenter(cell.x, cell.y))
  const minCx = Math.min(...centers.map((center) => center.cx)) - radius - 4
  const minCy = Math.min(...centers.map((center) => center.cy)) - radius - 4
  const width = Math.max(...centers.map((center) => center.cx)) - minCx + radius + 4
  const height = Math.max(...centers.map((center) => center.cy)) - minCy + radius + 4
  const selected = settlements.find((settlement) => settlement.id === selectedId) ?? null

  return (
    <figure className="map-panel">
      <svg className="map" viewBox={`0 0 ${width} ${height}`} width={width} height={height} role="group" aria-label="Hex map">
        {cells.map((cell) => {
          const center = hexCenter(cell.x, cell.y)
          const points = hexPoints(center.cx - minCx, center.cy - minCy)
          const labelX = center.cx - minCx
          const labelY = center.cy - minCy
          const settlement = cell.settlement
          const yours = settlement?.distance === 0
          return (
            <g key={settlement?.id ?? `${cell.x},${cell.y}`}>
              <polygon
                className={`map-hex${settlement ? (yours ? ' is-yours' : ' is-player') : ''}`}
                points={points}
                role={settlement ? 'button' : undefined}
                tabIndex={settlement ? 0 : undefined}
                aria-pressed={settlement ? settlement.id === selectedId : undefined}
                aria-label={settlement ? `${settlement.name}, ${yours ? 'your settlement' : 'player settlement'}, ${cell.x}, ${cell.y}` : undefined}
                onClick={settlement ? () => onSelect(settlement.id) : undefined}
                onKeyDown={settlement ? (event) => {
                  if (event.key !== 'Enter' && event.key !== ' ') return
                  event.preventDefault()
                  onSelect(settlement.id)
                } : undefined}
              />
              <text className={`map-hex-label${yours ? ' is-yours' : ''}`} x={labelX} y={labelY}>
                {cell.x},{cell.y}
              </text>
            </g>
          )
        })}
      </svg>
      <ul className="map-legend" role="list" aria-label="Map symbols">
        <li><span className="map-swatch is-yours" aria-hidden="true" /> Yours</li>
        <li><span className="map-swatch is-player" aria-hidden="true" /> Player</li>
      </ul>
      <figcaption>
        {selected
          ? `${selected.name}: ${selected.x}, ${selected.y}${selected.distance === 0 ? ' — your settlement' : ` — ${selected.distance} hexes away`}`
          : 'Select a settlement.'}
      </figcaption>
    </figure>
  )
}
