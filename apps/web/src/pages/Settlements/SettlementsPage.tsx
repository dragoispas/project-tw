import { Link } from 'react-router'
import { useGame } from '@/game.js'
import { placeLabel } from '@/pieces.js'
import { paths } from '@/routes'

export function SettlementsPage() {
  const game = useGame()
  if (!game.world) return <h1>Settlements</h1>

  return (
    <>
      <h1>Settlements</h1>
      {game.settlements.length === 0 ? (
        <p>No settlements.</p>
      ) : (
        <ul>
          {game.settlements.map((settlement) => {
            const spot = game.mapSettlements.find((candidate) => candidate.id === settlement.id)
            const label = spot ? placeLabel(settlement.name, spot.x, spot.y) : settlement.name
            return (
              <li key={settlement.id}>
                <Link to={paths.settlement(settlement.id)}>{label}</Link>
              </li>
            )
          })}
        </ul>
      )}
    </>
  )
}
