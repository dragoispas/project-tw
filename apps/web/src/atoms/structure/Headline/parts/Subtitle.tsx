import { cn } from 'cn';
import type { ComponentProps } from 'react';

import { headlineSubtitleClasses } from '../styles';

export const HeadlineSubtitle = ({
  className,
  ...rest
}: ComponentProps<'p'>) => {
  return <p className={cn(headlineSubtitleClasses, className)} {...rest} />;
};

HeadlineSubtitle.displayName = 'Headline.Subtitle';
