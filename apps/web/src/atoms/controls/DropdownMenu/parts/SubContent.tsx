import { dropdownMenuSubContentDefaults } from '@atoms/controls/DropdownMenu/defaults';
import type { DropdownMenuContentProps } from '@atoms/controls/DropdownMenu/types';
import { MenuPanel } from './Panel';

export const DropdownMenuSubContent = (props: DropdownMenuContentProps) => (
  <MenuPanel defaults={dropdownMenuSubContentDefaults} {...props} />
);

DropdownMenuSubContent.displayName = 'DropdownMenu.SubContent';
