import type { ComponentProps } from 'react';

import type { BoxSurface } from '@atoms/structure/Box/types';
import type {
  PolymorphicProps,
  StructureTag,
} from '@atoms/structure/polymorphic';

export type SectionPadding = 'none' | 'xs' | 'sm' | 'md' | 'lg';
export type SectionSurface = BoxSurface;

type SectionOwn = {
  surface?: SectionSurface;
};

export type SectionProps<T extends StructureTag = 'section'> = PolymorphicProps<
  T,
  SectionOwn
>;

type SectionContentOwn = {
  padding?: SectionPadding;
};

export type SectionContentProps = SectionContentOwn &
  Omit<ComponentProps<'div'>, keyof SectionContentOwn>;
