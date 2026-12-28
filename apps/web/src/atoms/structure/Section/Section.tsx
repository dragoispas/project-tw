import { cn } from 'cn';
import type { ReactElement } from 'react';

import { Box, type BoxProps } from '@atoms/structure/Box';
import type { StructureTag } from '@atoms/structure/polymorphic';
import { SectionBackground, SectionContent } from './parts';
import { sectionRootClasses } from './styles';
import type { SectionProps } from './types';

const SectionRoot = <T extends StructureTag = 'section'>({
  as,
  className,
  surface = 'transparent',
  ...rest
}: SectionProps<T>) => {
  const shell = {
    as: (as ?? 'section') as T,
    surface,
    className: cn(sectionRootClasses, className),
    ...rest,
  } as BoxProps<T>;

  return <Box {...shell} />;
};

type SectionComponent = {
  <T extends StructureTag = 'section'>(props: SectionProps<T>): ReactElement;
  Background: typeof SectionBackground;
  Content: typeof SectionContent;
};

export const Section = Object.assign(SectionRoot, {
  Background: SectionBackground,
  Content: SectionContent,
}) as SectionComponent;
