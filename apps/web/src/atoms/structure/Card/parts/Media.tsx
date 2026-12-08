import { cn } from 'cn';

import { Box } from '@atoms/structure/Box';
import type { CardSlotProps } from '@atoms/structure/Card/types';

export const CardMedia = ({ className, ...rest }: CardSlotProps) => (
  <Box
    className={cn(
      'w-full overflow-hidden [&>img]:w-full [&>img]:h-full [&>img]:object-cover [&>video]:w-full',
      className,
    )}
    {...rest}
  />
);

CardMedia.displayName = 'Card.Media';
