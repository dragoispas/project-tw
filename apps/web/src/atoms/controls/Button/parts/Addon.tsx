import { cn } from 'cn';

import { buttonAddonClasses } from '@atoms/controls/Button/styles';
import type { ButtonAddonProps } from '@atoms/controls/Button/types';

/** An icon or mark inside the button. It stays where you place it. */
export const ButtonAddon = ({
  className,
  children,
  ...rest
}: ButtonAddonProps) => (
  <span className={cn(buttonAddonClasses, className)} {...rest}>
    {children}
  </span>
);

ButtonAddon.displayName = 'Button.Addon';
