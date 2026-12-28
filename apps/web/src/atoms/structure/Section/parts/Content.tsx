import { cn } from 'cn';

import { Box } from '@atoms/structure/Box';
import { paddingClasses, sectionContentClasses } from '../styles';
import type { SectionContentProps } from '../types';

export const SectionContent = ({
  padding = 'lg',
  className,
  ...rest
}: SectionContentProps) => {
  return (
    <Box
      className={cn(sectionContentClasses, paddingClasses[padding], className)}
      {...rest}
    />
  );
};

SectionContent.displayName = 'Section.Content';
