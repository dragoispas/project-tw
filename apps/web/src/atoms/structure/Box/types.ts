import type {
  PolymorphicProps,
  StructureTag,
} from '@atoms/structure/polymorphic';
import type { SpacingScale } from '@atoms/structure/tokens';

export type BoxRounded = 'none' | 'sm' | 'md' | 'lg' | 'full';

/** `custom` applies no surface classes. `transparent` paints a transparent background. */
export type BoxSurface =
  | 'transparent'
  | 'background'
  | 'muted'
  | 'card'
  | 'custom';

type BoxOwn = {
  padding?: SpacingScale;
  rounded?: BoxRounded;
  surface?: BoxSurface;
};

export type BoxProps<T extends StructureTag = 'div'> = PolymorphicProps<
  T,
  BoxOwn
>;
