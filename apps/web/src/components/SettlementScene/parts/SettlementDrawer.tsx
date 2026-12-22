import { Box, Stack } from '@atoms';

import { drawerClasses } from '../styles';
import type { SettlementDrawerProps } from '../types';

import { DrawerBuildings } from './DrawerBuildings';
import { DrawerRecruitment } from './DrawerRecruitment';
import { DrawerUnits } from './DrawerUnits';
import { DrawerVillagers } from './DrawerVillagers';

export function SettlementDrawer({
  settlement,
  section,
}: SettlementDrawerProps) {
  return (
    <Box
      as='aside'
      padding='md'
      surface='card'
      aria-label={`${settlement.name} details`}
      className={drawerClasses}
    >
      <Stack key={section} gap='md'>
        {section === 'overview' && <DrawerVillagers settlement={settlement} />}
        {section === 'construction' && (
          <DrawerBuildings settlement={settlement} />
        )}
        {section === 'recruitment' && (
          <DrawerRecruitment settlement={settlement} />
        )}
        {section === 'units' && <DrawerUnits settlement={settlement} />}
      </Stack>
    </Box>
  );
}
