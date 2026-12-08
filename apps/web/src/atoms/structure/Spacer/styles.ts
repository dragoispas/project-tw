import type { SpacingScale } from '@atoms/structure/tokens';
import {
  spacingHeightClasses,
  spacingWidthClasses,
} from '@atoms/structure/tokens';
import type { SpacerAxis } from './types';

const base = 'shrink-0 block';

export function spacerClasses(
  axis: SpacerAxis = 'y',
  size: SpacingScale = 'md',
): string {
  if (axis === 'both') {
    return `${spacingWidthClasses[size]} ${spacingHeightClasses[size]}`;
  }

  if (axis === 'x') {
    return `${spacingWidthClasses[size]} h-auto`;
  }

  return `w-auto ${spacingHeightClasses[size]}`;
}

export { base as spacerBaseClasses };
