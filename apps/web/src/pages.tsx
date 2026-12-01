import { useEffect, useState, type FormEvent } from 'react'
import { SignOutButton, useAuth } from '@clerk/react'
import type { TroopKind } from '@game/contracts'
import { Button } from './components/ui/buttons/button.js'
import { Input } from './components/ui/inputs/input.js'
import { Checkbox } from './components/ui/selection/checkbox.js'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './components/ui/overlays/tooltip.js'
import { useGame } from './game.js'
import {
  CommandForm,
  CreateUnitForm,
  SettlementMap,
  benefitText,
  buildingLevels,
  completionText,
  durationText,
  granaryRunsOut,
  offerCost,
  placeById,
  placeLabel,
  sentBackText,
  supplyLasts,
  troopLabels,
  upkeepPerHour,
  villagerJobs,
} from './pieces.js'

export function OverviewPage() {
  const game = useGame()
  const world = game.world
  if (!world) return <h1>Overview</h1>

  return (
    <>
      {game.actionError && <p role="alert">{game.actionError}</p>}
      {game.settlements.map((settlement, index) => {
        const spot = game.mapSettlements.find((candidate) => candidate.id === settlement.id)
        const settlementTitle = spot ? placeLabel(settlement.name, spot.x, spot.y) : settlement.name
        return (
          <section key={settlement.id}>
            {index === 0 ? <h1>{settlementTitle}</h1> : <h2>{settlementTitle}</h2>}
            <h2>Resources</h2>
            <div>Villagers: {settlement.villagers.total}</div>
            <div>Free villagers: {settlement.villagers.free}</div>
            <div>Food: {settlement.food} / {settlement.granaryCapacity}</div>
            <div>Food per hour: {settlement.foodPerHour}</div>
            <div>{granaryRunsOut(settlement.food, settlement.foodPerHour)}</div>
            <div>Wood: {settlement.wood} / {settlement.warehouseCapacity} — {settlement.productionPerHour.wood} per hour</div>
            <div>Stone: {settlement.stone} / {settlement.warehouseCapacity} — {settlement.productionPerHour.stone} per hour</div>
            <div>Iron: {settlement.iron} / {settlement.warehouseCapacity} — {settlement.productionPerHour.iron} per hour</div>
            <h2>Garrison</h2>
            {(Object.entries(settlement.garrison) as [TroopKind, number][])
              .filter(([, count]) => count > 0)
              .map(([kind, count]) => (
                <div key={kind}>{troopLabels[kind]}: {count}</div>
              ))}
            <h2>Units</h2>
            {[
              ...game.units.filter((unit) => unit.stationedSettlementId === settlement.id),
              ...game.hosted.filter((unit) => unit.stationedSettlementId === settlement.id),
            ].map((unit) => {
              const guest = game.hosted.some((visitor) => visitor.id === unit.id)
              const rates = Object.fromEntries(settlement.troopOffers.map((offer) => [offer.kind, offer.foodUpkeep]))
              const troopList = (Object.entries(unit.troops) as [TroopKind, number][])
                .filter(([, count]) => count > 0)
                .map(([kind, count]) => `${count} ${troopLabels[kind]}`)
                .join(', ')
              const supply = unit.housed
                ? 'Housed, supply sealed.'
                : supplyLasts(unit.foodSupply, upkeepPerHour(unit.troops, rates, settlement.productionSpeed))
              return (
                <article key={unit.id} className="unit-card">
                  <h3>{unit.name}</h3>
                  <p>{guest ? 'Not yours' : 'Yours'}</p>
                  <p>{troopList || 'No troops'}</p>
                  <p>{unit.foodSupply} food. {supply}</p>
                  {game.orderNotice?.unitId === unit.id && game.orderNotice.tone === 'error' && (
                    <p role="alert">{game.orderNotice.text}</p>
                  )}
                  <div className="unit-line">
                    <form
                      className="unit-line"
                      method="post"
                      action={`/worlds/${world.id}/units/${unit.id}/supply`}
                      aria-label={`Add food to ${unit.name}`}
                      onSubmit={(event: FormEvent<HTMLFormElement>) => {
                        event.preventDefault()
                        const amount = Number(new FormData(event.currentTarget).get('food') ?? 0)
                        game.addUnitFood(world.id, unit.id, amount)
                      }}
                    >
                      <label htmlFor={`${unit.id}-food`}>Add food</label>
                      <Input id={`${unit.id}-food`} name="food" type="number" inputMode="numeric" min={1} step={1} required className="w-20" />
                      <Button type="submit" size="sm">Add</Button>
                    </form>
                    <Checkbox
                      id={`${unit.id}-house`}
                      checked={unit.housed}
                      onCheckedChange={(checked) => game.setHousing(world.id, unit.id, checked)}
                    />
                    <label htmlFor={`${unit.id}-house`}>House</label>
                  </div>
                  {guest ? (
                    <div className="unit-line">
                      {unit.returnSettlementId && (
                        <span>Return to {placeById(unit.returnSettlementId, unit.returnSettlementName, game.mapSettlements)}</span>
                      )}
                      <Button type="button" size="sm" variant="outline" onClick={() => game.dismissTroopUnit(world.id, unit.id)}>Send back</Button>
                    </div>
                  ) : (
                    <CommandForm
                      formId={unit.id}
                      action={`/worlds/${world.id}/units/${unit.id}/command`}
                      stationedSettlementId={unit.stationedSettlementId}
                      settlements={game.settlements}
                      mapSettlements={game.mapSettlements}
                      onSubmit={(form) => game.commandTroopUnit(world.id, unit.id, form)}
                      actions={(
                        <Button type="button" size="sm" variant="outline" onClick={() => game.dissolveTroopUnit(world.id, unit)}>
                          Dissolve
                        </Button>
                      )}
                    />
                  )}
                </article>
              )
            })}
            <CreateUnitForm
              formId={settlement.id}
              troops={(Object.entries(settlement.garrison) as [TroopKind, number][]).filter(([, count]) => count > 0)}
              rates={Object.fromEntries(settlement.troopOffers.map((offer) => [offer.kind, offer.foodUpkeep]))}
              productionSpeed={settlement.productionSpeed}
              onSubmit={(form) => game.createTroopUnit(world.id, settlement.id, form)}
            />
            <h2>Buildings</h2>
            <TooltipProvider>
            <div className="flex max-w-xl flex-col gap-2">
            {buildingLevels.map(([kind, label]) => {
              const project = settlement.projects.find((item) => item.kind === kind)
              const cost = settlement.upgradeCosts[kind]
              const nextBenefit = benefitText(settlement.nextBenefits[kind])
              const name = `${label} ${settlement.buildings[kind]}`
              return (
                <section key={kind} className="flex flex-col gap-1">
                  <div className="building-row">
                    <h3>
                      {nextBenefit ? (
                        <Tooltip>
                          <TooltipTrigger type="button">{name}</TooltipTrigger>
                          <TooltipContent>Next: {nextBenefit}</TooltipContent>
                        </Tooltip>
                      ) : name}
                    </h3>
                    {cost && (
                      <span className="building-cost">{cost.wood} wood, {cost.stone} stone, {cost.iron} iron, {cost.workerHours} worker-hours</span>
                    )}
                    <span className="building-action">
                      {cost && !project && (
                        <Button type="button" size="sm" onClick={() => game.startProject(world.id, settlement.id, kind)}>Upgrade</Button>
                      )}
                      {project && (
                        <span className="building-work">
                          <Button type="button" size="sm" variant="outline" onClick={() => game.changeConstructionWorkers(world.id, settlement, project.id, -1)}>-</Button>
                          <span>{project.assignedWorkers}</span>
                          <Button type="button" size="sm" variant="outline" onClick={() => game.changeConstructionWorkers(world.id, settlement, project.id, 1)}>+</Button>
                          <span>{completionText(project, settlement.constructionSpeed)}</span>
                          <Tooltip>
                            <TooltipTrigger
                              render={<Button type="button" size="sm" variant="outline" />}
                              onClick={() => game.cancelProject(world.id, settlement.id, project.id)}
                            >
                              Cancel
                            </TooltipTrigger>
                            <TooltipContent>
                              Returns {project.refund.wood} wood, {project.refund.stone} stone, {project.refund.iron} iron
                            </TooltipContent>
                          </Tooltip>
                        </span>
                      )}
                    </span>
                  </div>
                  {settlement.training.filter((order) => order.building === kind).map((order) => (
                    <p key={order.id}>
                      {troopLabels[order.kind]} — {order.status === 'training'
                        ? durationText((order.requiredMinutes - order.elapsedMinutes) / settlement.productionSpeed)
                        : 'queued'}
                    </p>
                  ))}
                  {settlement.troopOffers
                    .filter((offer) => offer.building === kind)
                    .map((offer) => (
                      <div key={offer.kind} className="flex flex-wrap items-center gap-2">
                        <Button type="button" size="sm" variant="outline" onClick={() => game.recruit(world.id, settlement.id, offer.kind)}>
                          Recruit {troopLabels[offer.kind]}
                        </Button>
                        <span>{offerCost(offer)} — {durationText(offer.trainingMinutes)} — upkeep {offer.foodUpkeep}</span>
                      </div>
                    ))}
                </section>
              )
            })}
            </div>
            </TooltipProvider>
            <h2>Villagers</h2>
            {villagerJobs.map(([job, label]) => (
              <div key={job}>
                <button type="button" onClick={() => game.moveVillager(world.id, settlement, job, -1)}>-</button>
                {label} villagers: {settlement.villagers[job]}
                <button type="button" onClick={() => game.moveVillager(world.id, settlement, job, 1)}>+</button>
              </div>
            ))}
          </section>
        )
      })}
    </>
  )
}

export function MapPage() {
  const game = useGame()
  const world = game.world
  return (
    <>
      <h1>Map</h1>
      {game.actionError && <p role="alert">{game.actionError}</p>}
      {game.orderNotice?.tone === 'ok' && <p role="status">{game.orderNotice.text}</p>}
      <SettlementMap
        settlements={game.mapSettlements}
        selectedId={game.selectedMapId}
        onSelect={game.setSelectedMapId}
      />
      <h2>Units on the road</h2>
      {game.units.some((unit) => unit.travelling) ? (
        <ul>
          {game.units.filter((unit) => unit.travelling).map((unit) => (
            <li key={unit.id}>
              <article>
                <h3>{unit.returning ? 'Retreat' : 'Support'}: {unit.name}</h3>
                <p>
                  {unit.returning ? 'Retreating to' : 'Supporting'} {placeById(unit.destinationSettlementId, unit.destinationName, game.mapSettlements)}.
                  {unit.arrivesAt && ` Arrives ${new Date(unit.arrivesAt).toLocaleString()}.`}
                  {unit.distance !== null && ` Distance ${unit.distance.toFixed(1)}.`}
                  {sentBackText(unit, game.mapSettlements)}
                </p>
                {world && !unit.returning && (
                  <button type="button" onClick={() => game.retreatTroopUnit(world.id, unit.id)}>Retreat</button>
                )}
              </article>
            </li>
          ))}
        </ul>
      ) : <p>No units are on the road.</p>}
      {game.incoming.length > 0 && (
        <>
          <h2>Incoming</h2>
          <ul>
            {game.incoming.map((unit) => (
              <li key={unit.id}>
                <article>
                  <h3>Support: {unit.name}</h3>
                  <p>
                    Coming to {placeById(unit.destinationSettlementId, unit.destinationName, game.mapSettlements)}.
                    {unit.arrivesAt && ` Arrives ${new Date(unit.arrivesAt).toLocaleString()}.`}
                    {unit.distance !== null && ` Distance ${unit.distance.toFixed(1)}.`}
                    {sentBackText(unit, game.mapSettlements)}
                  </p>
                </article>
              </li>
            ))}
          </ul>
        </>
      )}
      {world && game.units.some((unit) => unit.stationedSettlementId && !game.settlements.some((settlement) => settlement.id === unit.stationedSettlementId)) && (
        <>
          <h2>Units away</h2>
          <ul>
            {game.units.filter((unit) => unit.stationedSettlementId && !game.settlements.some((settlement) => settlement.id === unit.stationedSettlementId)).map((unit) => {
              const rates = Object.fromEntries((game.settlements[0]?.troopOffers ?? []).map((offer) => [offer.kind, offer.foodUpkeep]))
              const speed = game.settlements[0]?.productionSpeed ?? 1
              return (
                <li key={unit.id}>
                  <article>
                    <h3>{unit.name}</h3>
                    <p>
                      Stationed at {placeById(unit.stationedSettlementId, unit.stationedName, game.mapSettlements)}. Food {unit.foodSupply}.
                      {unit.housed ? ' The settlement is feeding it.' : ` ${supplyLasts(unit.foodSupply, upkeepPerHour(unit.troops, rates, speed))}`}
                      {sentBackText(unit, game.mapSettlements)}
                    </p>
                    {game.orderNotice?.unitId === unit.id && game.orderNotice.tone === 'error' && (
                      <p role="alert">{game.orderNotice.text}</p>
                    )}
                    <CommandForm
                      formId={`${unit.id}-away`}
                      action={`/worlds/${world.id}/units/${unit.id}/command`}
                      stationedSettlementId={unit.stationedSettlementId}
                      settlements={game.settlements}
                      mapSettlements={game.mapSettlements}
                      onSubmit={(form) => game.commandTroopUnit(world.id, unit.id, form)}
                    />
                  </article>
                </li>
              )
            })}
          </ul>
        </>
      )}
    </>
  )
}

export function AccountPage() {
  const { getToken } = useAuth()
  const [userId, setUserId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let ignore = false
    async function load() {
      const token = await getToken()
      const response = await fetch('/me', { headers: { Authorization: `Bearer ${token}` } })
      if (!response.ok) {
        if (!ignore) setError('Could not load the account')
        return
      }
      const body = await response.json() as { id: string }
      if (!ignore) setUserId(body.id)
    }
    load().catch(() => {
      if (!ignore) setError('Could not load the account')
    })
    return () => {
      ignore = true
    }
  }, [getToken])

  return (
    <>
      <h1>Account</h1>
      {error && <p role="alert">{error}</p>}
      <p>Game user {userId ?? '…'}</p>
      <SignOutButton>
        <button type="button" className="logout">Log out</button>
      </SignOutButton>
    </>
  )
}

export function WorldPage() {
  const game = useGame()
  return (
    <>
      <h1>World</h1>
      <p>Choose the world to play. The oldest world is used until you choose another.</p>
      <ul>
        {game.worlds.map((world) => (
          <li key={world.id}>
            <button
              type="button"
              aria-pressed={world.id === game.world?.id}
              onClick={() => game.chooseWorld(world.id)}
            >
              {world.name}
            </button>
            {world.id === game.world?.id && ' Current world'}
          </li>
        ))}
      </ul>
      {game.world && (
        <>
          <h2>Test speed</h2>
          <p>Server status: {game.health?.status}</p>
          <div>
            {[1, 10, 100, 1000].map((speed) => (
              <button key={speed} type="button" onClick={() => game.setSpeed(game.world!.id, speed)}>{speed}x</button>
            ))}
          </div>
          {game.settlements[0] && (
            <p>Resource speed {game.settlements[0].productionSpeed}. Construction speed {game.settlements[0].constructionSpeed}.</p>
          )}
        </>
      )}
    </>
  )
}
