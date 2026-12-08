import type { HTMLAttributes } from 'react';

import type {
  PolymorphicProps,
  StructureTag,
} from '@atoms/structure/polymorphic';

/** `standard` = solid card surface, `glass` = frosted glass effect, `custom` applies no built-in classes. */
export type CardVariant = 'standard' | 'glass' | 'custom';

type CardOwn = {
  variant?: CardVariant;
};

export type CardProps<T extends StructureTag = 'article'> = PolymorphicProps<
  T,
  CardOwn
>;

export type CardSlotProps = HTMLAttributes<HTMLDivElement>;
