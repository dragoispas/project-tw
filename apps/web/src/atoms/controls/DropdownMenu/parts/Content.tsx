import { DROPDOWN_MENU_CONTENT_DEFAULTS } from '@atoms/controls/DropdownMenu/constants';
import type { DropdownMenuContentProps } from '@atoms/controls/DropdownMenu/types';
import { MenuPanel } from './Panel';

export const DropdownMenuContent = (props: DropdownMenuContentProps) => (
  <MenuPanel defaults={DROPDOWN_MENU_CONTENT_DEFAULTS} {...props} />
);

DropdownMenuContent.displayName = 'DropdownMenu.Content';
