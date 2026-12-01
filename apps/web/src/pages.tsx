import { useEffect, useState, type FormEvent } from 'react'
import { SignOutButton, useAuth } from '@clerk/react'
import type { TroopKind } from '@game/contracts'
import { useGame } from './game.js'
import {
  CommandForm,
  CreateUnitForm,
  RetreatSetting,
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
            {index === 0 ? <h1>{settlement.name}</h1> : <h2>{settlement.name}</h2>}
            <p>{spot ? `${spot.x}, ${spot.y}` : settlementTitle}</p>
            <h2>Resources</h2>
            <div>Villagers: {settlement.villagers.total}</div>
            <div>Free villagers: {settlement.villagers.free}</div>
            <div>Food: {settlement.food} / {settlement.granaryCapacity}</div>
            <div>Food per hour: {settlement.foodPerHour}</div>
            <div>{granaryRunsOut(settlement.food, settlement.foodPerHour)}</div>
            <div>Wood: {settlement.wood} / {settlement.warehouseCapacity} — {settlement.productionPerHour.wood} per hour</div>
            <div>Stone: {settlement.stone} / {settlement.warehouseCapacity} — {settlement.productionPerHour.stone} per hour</div>
            <div>Iron: {settlement.iron} / {settlement.warehouseCapacity} — {settlement.productionPerHour.iron} per hour</div>
            <div>Gold: {settlement.gold} — {settlement.productionPerHour.gold} per hour</div>
            <div>Unmined gold: {settlement.goldReserve}</div>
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
              return (
                <article key={unit.id} className="unit-card">
                  <h3>{guest ? 'Not yours' : 'Your unit'}: {unit.name}</h3>
                  <p>
                    {troopList || 'No troops'}. Food {unit.foodSupply}.
                    {unit.housed
                      ? ` Housed, supply sealed. ${granaryRunsOut(settlement.food, settlement.foodPerHour)}`
                      : ` ${supplyLasts(unit.foodSupply, upkeepPerHour(unit.troops, rates, settlement.productionSpeed))}`}
                    {sentBackText(unit, game.mapSettlements)}
                  </p>
                  {game.orderNotice?.unitId === unit.id && game.orderNotice.tone === 'error' && (
                    <p role="alert">{game.orderNotice.text}</p>
                  )}
                  <div>
                    <input
                      id={`${unit.id}-house`}
                      type="checkbox"
                      checked={unit.housed}
                      onChange={(event) => game.setHousing(world.id, unit.id, event.target.checked)}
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
                      game.addUnitFood(world.id, unit.id, amount)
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
                    <button type="button" onClick={() => game.dismissTroopUnit(world.id, unit.id)}>Send back</button>
                  )}
                  {!guest && (
                    <>
                      <RetreatSetting
                        unitId={unit.id}
                        enabled={unit.retreatOnAttack}
                        available={unit.canRetreatOnAttack}
                        onChange={(enabled) => game.setRetreatOnAttack(world.id, unit.id, enabled)}
                      />
                      <CommandForm
                        formId={unit.id}
                        action={`/worlds/${world.id}/units/${unit.id}/command`}
                        stationedSettlementId={unit.stationedSettlementId}
                        settlements={game.settlements}
                        mapSettlements={game.mapSettlements}
                        onSubmit={(form) => game.commandTroopUnit(world.id, unit.id, form)}
                      />
                      <button type="button" onClick={() => game.dissolveTroopUnit(world.id, unit)}>Dissolve</button>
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
              onSubmit={(form) => game.createTroopUnit(world.id, settlement.id, form)}
            />
            <h2>Buildings</h2>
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
                    <button type="button" onClick={() => game.startProject(world.id, settlement.id, kind)}>Upgrade</button>
                  )}
                  {project && (
                    <>
                      <button type="button" onClick={() => game.changeConstructionWorkers(world.id, settlement, project.id, -1)}>-</button>
                      workers: {project.assignedWorkers}
                      <button type="button" onClick={() => game.changeConstructionWorkers(world.id, settlement, project.id, 1)}>+</button>
                      <span> — {completionText(project, settlement.constructionSpeed)}</span>
                      <button type="button" onClick={() => game.cancelProject(world.id, settlement.id, project.id)}>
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
                        <button type="button" onClick={() => game.recruit(world.id, settlement.id, offer.kind)}>
                          Recruit {troopLabels[offer.kind]}
                        </button>
                        <span> — {offerCost(offer)} — {durationText(offer.trainingMinutes)} — upkeep {offer.foodUpkeep}</span>
                      </div>
                    ))}
                </div>
              )
            })}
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
                <h3>{unit.returning ? 'Retreat' : unit.attacking ? 'Attack' : 'Support'}: {unit.name}</h3>
                <p>
                  {unit.returning ? 'Retreating to' : unit.attacking ? 'Attacking' : 'Supporting'} {placeById(unit.destinationSettlementId, unit.destinationName, game.mapSettlements)}.
                  {unit.arrivesAt && ` Arrives ${new Date(unit.arrivesAt).toLocaleString()}.`}
                  {unit.distance !== null && ` Distance ${unit.distance.toFixed(1)}.`}
                  {sentBackText(unit, game.mapSettlements)}
                </p>
                {world && (
                  <RetreatSetting
                    unitId={unit.id}
                    enabled={unit.retreatOnAttack}
                    available={unit.canRetreatOnAttack}
                    onChange={(enabled) => game.setRetreatOnAttack(world.id, unit.id, enabled)}
                  />
                )}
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
                  <h3>{unit.attacking ? 'Attack' : 'Support'}: {unit.name}</h3>
                  <p>
                    {unit.attacking ? 'Attacking' : 'Coming to'} {placeById(unit.destinationSettlementId, unit.destinationName, game.mapSettlements)}.
                    {unit.arrivesAt && ` Arrives ${new Date(unit.arrivesAt).toLocaleString()}.`}
                    {unit.distance !== null && ` Distance ${unit.distance.toFixed(1)}.`}
                    {sentBackText(unit, game.mapSettlements)}
                    {unit.retreatOnAttack && !unit.attacking && ' It retreats if the settlement is attacked.'}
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
                    <RetreatSetting
                      unitId={unit.id}
                      enabled={unit.retreatOnAttack}
                      available={unit.canRetreatOnAttack}
                      onChange={(enabled) => game.setRetreatOnAttack(world.id, unit.id, enabled)}
                    />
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

export function ReportsPage() {
  const { reports } = useGame()
  return (
    <>
      <h1>Reports</h1>
      {reports.length === 0 ? <p>No battle reports yet.</p> : (
        <ul>
          {reports.map((report) => (
            <li key={report.id}>
              <article>
                <h2>{report.unitName}</h2>
                <p>
                  You were the {report.youAre}. {report.winner === 'attacker' ? 'Attackers won.' : 'Defenders held.'}
                  {report.captured ? ' The settlement was captured.' : ''}
                </p>
                <pre>{report.summary}</pre>
              </article>
            </li>
          ))}
        </ul>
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
