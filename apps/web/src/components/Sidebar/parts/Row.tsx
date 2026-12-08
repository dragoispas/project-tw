import { cn } from 'cn';

import { Button } from '@atoms';
import {
  sidebarIconBoxClasses,
  sidebarLabelClasses,
  sidebarRowClasses,
} from '@components/Sidebar/styles';
import type { SidebarRowProps } from '@components/Sidebar/types';

/**
 * One button row: an icon that stays on the rail, a label that fades, and an optional trailing
 * mark. It is a link when it has an `href`. A trigger passes its `ref` and interaction props
 * through `rest`, as `Popover.Trigger` expects of `Button`.
 */
export const SidebarRow = ({
  icon,
  iconClass,
  suffix,
  suffixClass,
  className,
  children,
  ...rest
}: SidebarRowProps) => (
  <Button
    variant='text'
    color='custom'
    size='sm'
    className={cn(sidebarRowClasses, className)}
    {...rest}
  >
    {icon && (
      <Button.Addon
        className={cn(sidebarIconBoxClasses, iconClass)}
        aria-hidden='true'
      >
        {icon}
      </Button.Addon>
    )}
    <span className={sidebarLabelClasses}>{children}</span>
    {suffix && <Button.Addon className={suffixClass}>{suffix}</Button.Addon>}
  </Button>
);

SidebarRow.displayName = 'Sidebar.Row';
