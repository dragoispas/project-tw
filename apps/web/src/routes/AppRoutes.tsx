import { Navigate, Route, Routes } from 'react-router'
import { AccountPage, MapPage, SettlementPage, SettlementsPage, WorldPage } from '@/pages'
import { paths } from '@/routes/paths'

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to={paths.map} replace />} />
      <Route path={paths.map} element={<MapPage />} />
      <Route path={paths.settlements} element={<SettlementsPage />} />
      <Route path="/settlements/:settlementId" element={<SettlementPage />} />
      <Route path={paths.account} element={<AccountPage />} />
      <Route path={paths.world} element={<WorldPage />} />
    </Routes>
  )
}
