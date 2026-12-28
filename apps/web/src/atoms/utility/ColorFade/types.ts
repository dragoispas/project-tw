import type { ComponentProps } from 'react';

export type ColorFadeDirection = 'to-bottom' | 'to-top' | 'to-left' | 'to-right';

export interface ColorFadeProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** Any CSS color value, e.g. `transparent`, `#000`, `var(--background)`. */
  from?: string;
  to?: string;
  direction?: ColorFadeDirection;
}
