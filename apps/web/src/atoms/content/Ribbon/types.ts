import type { HTMLAttributes } from 'react';

export type RibbonColor =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'glass'
  | 'custom';

export type RibbonPosition = 'top-right' | 'top-left';

export interface RibbonProps extends Omit<
  HTMLAttributes<HTMLSpanElement>,
  'children' | 'color'
> {
  text: string;
  color?: RibbonColor;
  position?: RibbonPosition;
}
