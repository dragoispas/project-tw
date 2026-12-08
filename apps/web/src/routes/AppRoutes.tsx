import { Route, Routes } from 'react-router'
import { AccountPage, MapPage, OverviewPage, WorldPage } from '@/pages'
import { paths } from '@/routes/paths'

export function AppRoutes() {
  return (
    <Routes>
      <Route path={paths.overview} element={<OverviewPage />} />
      <Route path={paths.map} element={<MapPage />} />
      <Route path={paths.account} element={<AccountPage />} />
      <Route path={paths.world} element={<WorldPage />} />
    </Routes>
  )
}
