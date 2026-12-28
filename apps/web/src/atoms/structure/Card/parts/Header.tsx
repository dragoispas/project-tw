import { cn } from 'cn';
import type { ComponentProps } from 'react';

import { Stack } from '@atoms/structure/Stack';
import { cardSlotClasses } from '../styles';

export const CardHeader = ({
  className,
  ...rest
}: ComponentProps<'header'>) => {
  return (
    <Stack
      as='header'
      direction='column'
      gap='none'
      className={cn(cardSlotClasses, className)}
      {...rest}
    />
  );
};

CardHeader.displayName = 'Card.Header';
