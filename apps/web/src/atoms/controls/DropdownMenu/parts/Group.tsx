import { cn } from 'cn';

import { dropdownGroupClasses } from '@atoms/controls/DropdownMenu/styles';
import type { DropdownMenuPartProps } from '@atoms/controls/DropdownMenu/types';

export const DropdownMenuGroup = ({
  className,
  children,
  ...rest
}: DropdownMenuPartProps) => (
  <div role='group' className={cn(dropdownGroupClasses, className)} {...rest}>
    {children}
  </div>
);

DropdownMenuGroup.displayName = 'DropdownMenu.Group';
