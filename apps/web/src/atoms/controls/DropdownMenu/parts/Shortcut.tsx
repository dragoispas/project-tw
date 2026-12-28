import { cn } from 'cn';

import { dropdownShortcutClasses } from '@atoms/controls/DropdownMenu/styles';
import type { DropdownMenuPartProps } from '@atoms/controls/DropdownMenu/types';

export const DropdownMenuShortcut = ({
  className,
  children,
  ...rest
}: DropdownMenuPartProps) => (
  <span className={cn(dropdownShortcutClasses, className)} {...rest}>
    {children}
  </span>
);

DropdownMenuShortcut.displayName = 'DropdownMenu.Shortcut';
