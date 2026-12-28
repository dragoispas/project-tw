import { cn } from 'cn';
import type { ComponentProps } from 'react';

import { Stack } from '@atoms/structure/Stack';
import { cardSlotClasses } from '../styles';

export const CardActions = ({
  className,
  ...rest
}: ComponentProps<'footer'>) => {
  return (
    <Stack
      as='footer'
      direction='row'
      align='center'
      wrap
      gap='sm'
      className={cn(cardSlotClasses, className)}
      {...rest}
    />
  );
};

CardActions.displayName = 'Card.Actions';
