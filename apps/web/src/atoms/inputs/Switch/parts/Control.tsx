import { cn } from 'cn';

import {
  switchInputClasses,
  switchThumbClasses,
  switchTrackClasses,
} from '@atoms/inputs/Switch/styles';
import type { SwitchControlProps } from '@atoms/inputs/Switch/types';

export const SwitchControl = ({
  color,
  size,
  invalid,
  thumbClass,
  className,
  input,
  children,
}: SwitchControlProps) => (
  <span className={cn(switchTrackClasses(color, size, invalid), className)}>
    <input
      type='checkbox'
      role='switch'
      className={switchInputClasses}
      aria-invalid={invalid ? true : undefined}
      {...input}
    />
    <span
      className={cn(switchThumbClasses(color, size), thumbClass)}
      aria-hidden='true'
    >
      {children}
    </span>
  </span>
);
