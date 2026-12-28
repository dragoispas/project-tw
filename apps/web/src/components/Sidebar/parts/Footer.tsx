import { cn } from 'cn';

import { Stack } from '@atoms';
import { sidebarFooterClasses } from '@components/Sidebar/styles';
import type { SidebarRegionProps } from '@components/Sidebar/types';

/** The bordered region below the navigation. */
export const SidebarFooter = ({ className, ...rest }: SidebarRegionProps) => (
  <Stack
    gap='xs'
    className={cn(sidebarFooterClasses, className)}
    {...rest}
  />
);

SidebarFooter.displayName = 'Sidebar.Footer';
