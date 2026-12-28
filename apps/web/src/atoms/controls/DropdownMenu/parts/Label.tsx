import { cn } from 'cn';

import {
  dropdownInsetClasses,
  dropdownLabelClasses,
} from '@atoms/controls/DropdownMenu/styles';
import type { DropdownMenuLabelProps } from '@atoms/controls/DropdownMenu/types';

export const DropdownMenuLabel = ({
  inset = false,
  className,
  children,
  ...rest
}: DropdownMenuLabelProps) => (
  <div
    className={cn(dropdownLabelClasses, inset && dropdownInsetClasses, className)}
    {...rest}
  >
    {children}
  </div>
);

DropdownMenuLabel.displayName = 'DropdownMenu.Label';
