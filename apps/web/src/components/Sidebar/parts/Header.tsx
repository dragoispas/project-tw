import { cn } from 'cn';

import { Stack } from '@atoms';
import { sidebarHeaderClasses } from '@components/Sidebar/styles';
import type { SidebarRegionProps } from '@components/Sidebar/types';

/** The bordered region above the navigation. Items sit in a row, centered. */
export const SidebarHeader = ({ className, ...rest }: SidebarRegionProps) => (
  <Stack
    direction='row'
    align='center'
    gap='sm'
    className={cn(sidebarHeaderClasses, className)}
    {...rest}
  />
);

SidebarHeader.displayName = 'Sidebar.Header';
