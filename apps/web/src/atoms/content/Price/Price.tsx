import { cn } from 'cn';

import { Stack } from '@atoms/structure/Stack';
import { priceClasses } from './styles';
import type { PriceProps } from './types';

export const Price = ({
  description,
  price,
  period,
  alignment = 'center',
  className,
  ...rest
}: PriceProps) => (
  <Stack
    align='center'
    justify='center'
    gap='xs'
    className={cn(priceClasses(alignment), className)}
    {...rest}
  >
    {description && <span className='text-sm text-primary'>{description}</span>}
    {price && <span className='text-4xl font-extrabold'>{price}</span>}
    {period && <span className='text-sm text-primary'>{period}</span>}
  </Stack>
);
