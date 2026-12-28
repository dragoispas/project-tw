import { cn } from 'cn';

import { Box } from '@atoms/structure/Box';
import type { CardSlotProps } from '@atoms/structure/Card/types';
import { cardMediaClasses } from '../styles';

export const CardMedia = ({ className, ...rest }: CardSlotProps) => (
  <Box className={cn(cardMediaClasses, className)} {...rest} />
);

CardMedia.displayName = 'Card.Media';
