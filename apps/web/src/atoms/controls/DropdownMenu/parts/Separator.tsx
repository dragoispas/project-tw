import { cn } from 'cn';

import { dropdownSeparatorClasses } from '@atoms/controls/DropdownMenu/styles';
import type { DropdownMenuPartProps } from '@atoms/controls/DropdownMenu/types';

export const DropdownMenuSeparator = ({
  className,
  ...rest
}: DropdownMenuPartProps) => (
  <div
    role='separator'
    className={cn(dropdownSeparatorClasses, className)}
    {...rest}
  />
);

DropdownMenuSeparator.displayName = 'DropdownMenu.Separator';
