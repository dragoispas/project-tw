import { dropdownMenuSubDelays } from '@atoms/controls/DropdownMenu/defaults';
import type { DropdownMenuSubProps } from '@atoms/controls/DropdownMenu/types';
import { MenuNode } from './MenuNode';

export const DropdownMenuSub = ({
  openDelay = dropdownMenuSubDelays.openDelay,
  closeDelay = dropdownMenuSubDelays.closeDelay,
  children,
}: DropdownMenuSubProps) => (
  <MenuNode openDelay={openDelay} closeDelay={closeDelay}>
    {children}
  </MenuNode>
);

DropdownMenuSub.displayName = 'DropdownMenu.Sub';
