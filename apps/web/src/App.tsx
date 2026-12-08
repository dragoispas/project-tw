import { NavLink } from 'react-router'
import { Show, SignInButton, SignOutButton, SignUpButton } from '@clerk/react'
import { GameProvider, useGame } from '@/game.js'
import { AppRoutes, paths } from '@/routes'

export function App() {
  return (
    <>
      <Show when="signed-out">
        <main>
          <h1>Strategy game</h1>
          <SignInButton />
          <SignUpButton />
        </main>
      </Show>
      <Show when="signed-in">
        <GameProvider>
          <GameShell />
        </GameProvider>
      </Show>
    </>
  )
}

function GameShell() {
  const { world } = useGame()

  return (
    <>
      <header className="site-header">
        <NavLink to={paths.world}>{world?.name ?? 'World'}</NavLink>
        <nav aria-label="Account">
          <ul>
            <li><NavLink to={paths.account}>Account</NavLink></li>
            <li>
              <SignOutButton>
                <button type="button" className="logout">Log out</button>
              </SignOutButton>
            </li>
          </ul>
        </nav>
      </header>
      <nav className="game-nav" aria-label="Game">
        <ul>
          <li><NavLink to={paths.overview} end>Overview</NavLink></li>
          <li><NavLink to={paths.map}>Map</NavLink></li>
        </ul>
      </nav>
      <main>
        <AppRoutes />
      </main>
      <footer>
        <p>{world?.name}</p>
      </footer>
    </>
  )
}
