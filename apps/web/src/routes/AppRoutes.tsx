import { Navigate, Route, Routes } from 'react-router'
import { GameProvider } from '@/game.js'
import {
  AccountPage,
  MapPage,
  SettlementPage,
  SettlementsPage,
  SignInPage,
  SignUpPage,
  WorldPage,
} from '@/pages'
import { paths } from '@/routes/paths'
import { GameShell } from '@/shell/GameShell'
import { RequireAuth } from './RequireAuth'

function SignedInGame() {
  return (
    <GameProvider>
      <GameShell />
    </GameProvider>
  )
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path={`${paths.signIn}/*`} element={<SignInPage />} />
      <Route path={`${paths.signUp}/*`} element={<SignUpPage />} />
      <Route element={<RequireAuth />}>
        <Route element={<SignedInGame />}>
          <Route path="/" element={<Navigate to={paths.map} replace />} />
          <Route path={paths.map} element={<MapPage />} />
          <Route path={paths.settlements} element={<SettlementsPage />} />
          <Route path="/settlements/:settlementId" element={<SettlementPage />} />
          <Route path={paths.account} element={<AccountPage />} />
          <Route path={paths.world} element={<WorldPage />} />
        </Route>
      </Route>
    </Routes>
  )
}
