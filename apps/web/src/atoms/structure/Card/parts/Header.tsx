import { cn } from 'cn';
import type { ComponentProps } from 'react';

import { Stack } from '@atoms/structure/Stack';

export const CardHeader = ({
  className,
  ...rest
}: ComponentProps<'header'>) => {
  return (
    <Stack
      as='header'
      direction='column'
      gap='none'
      className={cn('px-6 py-4', className)}
      {...rest}
    />
  );
};

CardHeader.displayName = 'Card.Header';
