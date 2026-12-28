import type { SpinnerSize } from './types';

import './styles.scss';

const sizes: Record<SpinnerSize, string> = {
  sm: 'size-4',
  md: 'size-5',
  lg: 'size-6',
};

export const spinnerBaseClasses = 'spinner inline-flex shrink-0 text-current';

export function spinnerClasses(size: SpinnerSize): string {
  return sizes[size];
}
