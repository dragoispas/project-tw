import { cn } from 'cn';
import type { ComponentProps } from 'react';

import { headlineTaglineClasses } from '../styles';

export const HeadlineTagline = ({
  className,
  ...rest
}: ComponentProps<'p'>) => {
  return <p className={cn(headlineTaglineClasses, className)} {...rest} />;
};

HeadlineTagline.displayName = 'Headline.Tagline';
