import { cn } from 'cn';

import { switchOffGlyphClasses } from '@atoms/inputs/Switch/styles';
import type { SwitchGlyphProps } from '@atoms/inputs/Switch/types';

export const SwitchOff = ({
  className,
  children,
  ...rest
}: SwitchGlyphProps) => (
  <span
    className={cn(switchOffGlyphClasses, className)}
    data-slot='off'
    {...rest}
  >
    {children}
  </span>
);

SwitchOff.displayName = 'Switch.Off';
