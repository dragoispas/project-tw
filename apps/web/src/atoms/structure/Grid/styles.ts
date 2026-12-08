import type { AlignItems, SpacingScale } from '@atoms/structure/tokens';
import { alignItemsClasses, spacingGapClasses } from '@atoms/structure/tokens';
import type { GridCols, GridJustify } from './types';

const base = 'grid';

const colsClasses: Record<GridCols, string> = {
  1: 'grid-cols-1',
  2: 'grid-cols-2',
  3: 'grid-cols-3',
  4: 'grid-cols-4',
  5: 'grid-cols-5',
  6: 'grid-cols-6',
  7: 'grid-cols-7',
  8: 'grid-cols-8',
  9: 'grid-cols-9',
  10: 'grid-cols-10',
  11: 'grid-cols-11',
  12: 'grid-cols-12',
};

/** `justify-content` does nothing here: every track is `1fr`, so there is no free space to distribute. */
const justifyClasses: Record<GridJustify, string> = {
  start: 'justify-items-start',
  center: 'justify-items-center',
  end: 'justify-items-end',
  stretch: 'justify-items-stretch',
};

export function gridClasses(
  cols: GridCols = 1,
  gap: SpacingScale = 'none',
  align?: AlignItems,
  justify?: GridJustify,
): string {
  return [
    colsClasses[cols],
    spacingGapClasses[gap],
    align ? alignItemsClasses[align] : '',
    justify ? justifyClasses[justify] : '',
  ]
    .filter(Boolean)
    .join(' ');
}

export { base as gridBaseClasses };
