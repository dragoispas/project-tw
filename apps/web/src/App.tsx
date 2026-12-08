import { Show, SignInButton, SignUpButton } from '@clerk/react'
import { GameProvider } from '@/game.js'
import { AppRoutes, paths } from '@/routes'
import { AppSidebar } from '@/shell/AppSidebar'

export function App() {
  return (
    <>
      <Show when="signed-out">
        <main>
          <h1>Strategy game</h1>
          <SignInButton forceRedirectUrl={paths.map} />
          <SignUpButton forceRedirectUrl={paths.map} />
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
  return (
    <div className="flex h-dvh overflow-hidden">
      <AppSidebar />
      <main className="min-w-0 flex-1 overflow-y-auto px-5 py-4">
        <AppRoutes />
      </main>
    </div>
  )
}
