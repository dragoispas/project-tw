import type { HTMLAttributes } from 'react';

export type SpinnerSize = 'sm' | 'md' | 'lg';

export interface SpinnerProps extends Omit<
  HTMLAttributes<HTMLSpanElement>,
  'children'
> {
  size?: SpinnerSize;
  label?: string;
}
