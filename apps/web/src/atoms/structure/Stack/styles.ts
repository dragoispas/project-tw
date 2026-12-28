import type {
  AlignItems,
  JustifyContent,
  SpacingScale,
} from '@atoms/structure/tokens';
import {
  alignItemsClasses,
  justifyContentClasses,
  spacingGapClasses,
} from '@atoms/structure/tokens';
import type { StackDirection } from './types';

const base = 'flex';

const directionClasses: Record<StackDirection, string> = {
  row: 'flex-row',
  column: 'flex-col',
  'row-reverse': 'flex-row-reverse',
  'column-reverse': 'flex-col-reverse',
};

export function stackClasses(
  direction: StackDirection = 'column',
  gap: SpacingScale = 'none',
  align?: AlignItems,
  justify?: JustifyContent,
  wrap = false,
): string {
  return [
    directionClasses[direction],
    spacingGapClasses[gap],
    align ? alignItemsClasses[align] : '',
    justify ? justifyContentClasses[justify] : '',
    wrap ? 'flex-wrap' : '',
  ]
    .filter(Boolean)
    .join(' ');
}

export { base as stackBaseClasses };
