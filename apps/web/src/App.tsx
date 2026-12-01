import { NavLink, Route, Routes } from 'react-router'
import { Show, SignInButton, SignOutButton, SignUpButton } from '@clerk/react'
import { GameProvider, useGame } from './game.js'
import { AccountPage, MapPage, OverviewPage, WorldPage } from './pages.js'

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
        <NavLink to="/world">{world?.name ?? 'World'}</NavLink>
        <nav aria-label="Account">
          <ul>
            <li><NavLink to="/account">Account</NavLink></li>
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
          <li><NavLink to="/" end>Overview</NavLink></li>
          <li><NavLink to="/map">Map</NavLink></li>
        </ul>
      </nav>
      <main>
        <Routes>
          <Route path="/" element={<OverviewPage />} />
          <Route path="/map" element={<MapPage />} />
          <Route path="/account" element={<AccountPage />} />
          <Route path="/world" element={<WorldPage />} />
        </Routes>
      </main>
      <footer>
        <p>{world?.name}</p>
      </footer>
    </>
  )
}
