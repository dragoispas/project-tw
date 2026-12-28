import { cn } from 'cn';

import { Box } from '@atoms/structure/Box';
import { HeadlineSubtitle, HeadlineTagline, HeadlineTitle } from './parts';
import { headlineAlignClasses, headlineContainerClasses } from './styles';
import type { HeadlineProps } from './types';

const HeadlineRoot = ({
  align = 'center',
  className,
  children,
  ...rest
}: HeadlineProps) => {
  if (children == null || children === false || children === true) return null;

  return (
    <Box
      className={cn(
        headlineContainerClasses,
        headlineAlignClasses[align],
        className,
      )}
      {...rest}
    >
      {children}
    </Box>
  );
};

HeadlineRoot.displayName = 'Headline';

export const Headline = Object.assign(HeadlineRoot, {
  Tagline: HeadlineTagline,
  Title: HeadlineTitle,
  Subtitle: HeadlineSubtitle,
});
