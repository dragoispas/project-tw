import { cn } from 'cn';
import type { ComponentProps } from 'react';

import { Stack } from '@atoms/structure/Stack';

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
      className={cn('px-6 py-4', className)}
      {...rest}
    />
  );
};

CardActions.displayName = 'Card.Actions';
