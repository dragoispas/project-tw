import { cn } from 'cn';
import type { ComponentProps } from 'react';

import { Box } from '@atoms/structure/Box';
import { sectionBackgroundClasses } from '../styles';

/** Decorative layer. It covers the section and stays out of the accessibility tree. */
export const SectionBackground = ({
  className,
  ...rest
}: ComponentProps<'div'>) => {
  return (
    <Box
      {...rest}
      className={cn(sectionBackgroundClasses, className)}
      aria-hidden='true'
      inert
    />
  );
};

SectionBackground.displayName = 'Section.Background';
