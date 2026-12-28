import { cn } from 'cn';

import { headlineTitleClasses } from '../styles';
import type { HeadlineTitleProps } from '../types';

export const HeadlineTitle = ({
  level: Tag = 'h2',
  className,
  ...rest
}: HeadlineTitleProps) => {
  return <Tag className={cn(headlineTitleClasses, className)} {...rest} />;
};

HeadlineTitle.displayName = 'Headline.Title';
