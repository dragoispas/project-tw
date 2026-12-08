import type {
  PolymorphicProps,
  StructureTag,
} from '@atoms/structure/polymorphic';
import type {
  AlignItems,
  JustifyContent,
  SpacingScale,
} from '@atoms/structure/tokens';

/** `*-reverse` changes visual order only. Keyboard order stays the DOM order. */
export type StackDirection =
  | 'row'
  | 'column'
  | 'row-reverse'
  | 'column-reverse';

type StackOwn = {
  direction?: StackDirection;
  gap?: SpacingScale;
  align?: AlignItems;
  justify?: JustifyContent;
  wrap?: boolean;
};

export type StackProps<T extends StructureTag = 'div'> = PolymorphicProps<
  T,
  StackOwn
>;
