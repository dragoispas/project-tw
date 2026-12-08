import { cn } from 'cn';

import { spacerBaseClasses, spacerClasses } from './styles';
import type { SpacerProps } from './types';

export const Spacer = ({
  axis = 'y',
  size = 'md',
  className,
  ...rest
}: SpacerProps) => (
  <div
    className={cn(spacerBaseClasses, spacerClasses(axis, size), className)}
    {...rest}
    aria-hidden='true'
  />
);

Spacer.displayName = 'Spacer';
