import { cn } from 'cn';

import { switchOnGlyphClasses } from '@atoms/inputs/Switch/styles';
import type { SwitchGlyphProps } from '@atoms/inputs/Switch/types';

export const SwitchOn = ({
  className,
  children,
  ...rest
}: SwitchGlyphProps) => (
  <span
    className={cn(switchOnGlyphClasses, className)}
    data-slot='on'
    {...rest}
  >
    {children}
  </span>
);

SwitchOn.displayName = 'Switch.On';
