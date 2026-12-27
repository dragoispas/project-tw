import { Outlet } from 'react-router'

import { Box, Stack } from '@atoms'
import { AppSidebar } from '@/shell/AppSidebar'

export function GameShell() {
  return (
    <Stack direction="row" className="h-dvh overflow-hidden">
      <AppSidebar />
      <Box as="main" className="min-w-0 flex-1 overflow-y-auto">
        <Outlet />
      </Box>
    </Stack>
  )
}
