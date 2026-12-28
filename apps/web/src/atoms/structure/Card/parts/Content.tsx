import { cn } from 'cn';

import type { CardSlotProps } from '@atoms/structure/Card/types';
import { cardSlotClasses } from '../styles';

export const CardContent = ({ className, ...rest }: CardSlotProps) => (
  <div className={cn(cardSlotClasses, className)} {...rest} />
);

CardContent.displayName = 'Card.Content';
