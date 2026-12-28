import { FloatingTree, useFloatingParentNodeId } from '@floating-ui/react';

import {
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
  MenuNode,
} from './parts';
import type { DropdownMenuProps } from './types';

const DropdownMenuRoot = ({
  closeOnSelect = true,
  loop = true,
  ...rest
}: DropdownMenuProps) => {
  const parentId = useFloatingParentNodeId();
  const node = <MenuNode closeOnSelect={closeOnSelect} loop={loop} {...rest} />;

  // A menu inside another menu's tree joins it as a submenu.
  return parentId === null ? <FloatingTree>{node}</FloatingTree> : node;
};

DropdownMenuRoot.displayName = 'DropdownMenu';

export const DropdownMenu = Object.assign(DropdownMenuRoot, {
  Trigger: DropdownMenuTrigger,
  Content: DropdownMenuContent,
  Item: DropdownMenuItem,
  Label: DropdownMenuLabel,
  Separator: DropdownMenuSeparator,
  Group: DropdownMenuGroup,
  Shortcut: DropdownMenuShortcut,
  Sub: DropdownMenuSub,
  SubTrigger: DropdownMenuSubTrigger,
  SubContent: DropdownMenuSubContent,
});
