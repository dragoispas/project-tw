import { dropdownMenuContentDefaults } from '@atoms/controls/DropdownMenu/defaults';
import type { DropdownMenuContentProps } from '@atoms/controls/DropdownMenu/types';
import { MenuPanel } from './Panel';

export const DropdownMenuContent = (props: DropdownMenuContentProps) => (
  <MenuPanel defaults={dropdownMenuContentDefaults} {...props} />
);

DropdownMenuContent.displayName = 'DropdownMenu.Content';
