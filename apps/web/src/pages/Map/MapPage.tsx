import { useGame } from '@/game.js'
import {
  CommandForm,
  SettlementMap,
  placeById,
  sentBackText,
  supplyLasts,
  upkeepPerHour,
} from '@/pieces.js'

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
                      onSubmit={(form) => {
                        const data = new FormData(form)
                        const returnSettlementId = String(data.get('returnSettlementId') ?? '')
                        const origin = returnSettlementId === '' || returnSettlementId === 'origin'
                        void game.commandTroopUnit(world.id, unit.id, {
                          order: 'support',
                          destinationSettlementId: String(data.get('destinationSettlementId') ?? ''),
                          returnSettlementId: origin ? null : returnSettlementId,
                        })
                      }}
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
