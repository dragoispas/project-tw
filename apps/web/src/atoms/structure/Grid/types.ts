import type {
  PolymorphicProps,
  StructureTag,
} from '@atoms/structure/polymorphic';
import type { AlignItems, SpacingScale } from '@atoms/structure/tokens';

export type GridCols = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

/** Horizontal alignment of an item inside its cell (`justify-items`). */
export type GridJustify = 'start' | 'center' | 'end' | 'stretch';

type GridOwn = {
  cols?: GridCols;
  gap?: SpacingScale;
  /** Vertical alignment of an item inside its cell (`align-items`). */
  align?: AlignItems;
  justify?: GridJustify;
};

export type GridProps<T extends StructureTag = 'div'> = PolymorphicProps<
  T,
  GridOwn
>;
