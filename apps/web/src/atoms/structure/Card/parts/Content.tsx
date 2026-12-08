import { cn } from 'cn';

import type { CardSlotProps } from '@atoms/structure/Card/types';

export const CardContent = ({ className, ...rest }: CardSlotProps) => (
  <div className={cn('px-6 py-4', className)} {...rest} />
);

CardContent.displayName = 'Card.Content';
