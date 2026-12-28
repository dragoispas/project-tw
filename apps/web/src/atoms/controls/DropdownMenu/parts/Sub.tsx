import { DROPDOWN_MENU_SUB_DELAYS } from '@atoms/controls/DropdownMenu/constants';
import type { DropdownMenuSubProps } from '@atoms/controls/DropdownMenu/types';
import { MenuNode } from './MenuNode';

export const DropdownMenuSub = ({
  openDelay = DROPDOWN_MENU_SUB_DELAYS.openDelay,
  closeDelay = DROPDOWN_MENU_SUB_DELAYS.closeDelay,
  children,
}: DropdownMenuSubProps) => (
  <MenuNode openDelay={openDelay} closeDelay={closeDelay}>
    {children}
  </MenuNode>
);

DropdownMenuSub.displayName = 'DropdownMenu.Sub';
