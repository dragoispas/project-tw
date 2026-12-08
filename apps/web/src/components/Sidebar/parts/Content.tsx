import { cn } from 'cn';

import { Stack } from '@atoms';
import { sidebarContentClasses } from '@components/Sidebar/styles';
import type { SidebarRegionProps } from '@components/Sidebar/types';
import { useSidebarContext } from './context';

/** The scrolling navigation landmark, named by the root's `label`. */
export const SidebarContent = ({ className, ...rest }: SidebarRegionProps) => {
  const { label } = useSidebarContext();

  return (
    <Stack
      as='nav'
      gap='xs'
      aria-label={label}
      className={cn(sidebarContentClasses, className)}
      {...rest}
    />
  );
};

SidebarContent.displayName = 'Sidebar.Content';
