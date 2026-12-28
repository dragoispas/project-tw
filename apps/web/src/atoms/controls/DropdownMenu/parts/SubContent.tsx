import { DROPDOWN_MENU_SUB_CONTENT_DEFAULTS } from '@atoms/controls/DropdownMenu/constants';
import type { DropdownMenuContentProps } from '@atoms/controls/DropdownMenu/types';
import { MenuPanel } from './Panel';

export const DropdownMenuSubContent = (props: DropdownMenuContentProps) => (
  <MenuPanel defaults={DROPDOWN_MENU_SUB_CONTENT_DEFAULTS} {...props} />
);

DropdownMenuSubContent.displayName = 'DropdownMenu.SubContent';
