import type { HTMLAttributes } from 'react';

export type SpinnerVariant = 'loader-1' | 'loader-2' | 'loader-3' | 'loader-4';

export type SpinnerSize = 'sm' | 'md' | 'lg';

export interface SpinnerProps extends Omit<
  HTMLAttributes<HTMLSpanElement>,
  'children'
> {
  variant?: SpinnerVariant;
  size?: SpinnerSize;
  label?: string;
}
