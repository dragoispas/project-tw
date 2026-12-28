import type { HTMLAttributes } from 'react';

import type {
  PolymorphicProps,
  StructureTag,
} from '@atoms/structure/polymorphic';

/** `standard` = solid card surface, `custom` applies no built-in classes. */
export type CardVariant = 'standard' | 'custom';

type CardOwn = {
  variant?: CardVariant;
};

export type CardProps<T extends StructureTag = 'article'> = PolymorphicProps<
  T,
  CardOwn
>;

export type CardSlotProps = HTMLAttributes<HTMLDivElement>;
