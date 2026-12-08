import { useGame } from '@/game.js'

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
