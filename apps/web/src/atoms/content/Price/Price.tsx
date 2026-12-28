import { cn } from 'cn';

import { Stack } from '@atoms/structure/Stack';
import { priceClasses, priceMetaClasses, priceValueClasses } from './styles';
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
    {description && <span className={priceMetaClasses}>{description}</span>}
    {price && <span className={priceValueClasses}>{price}</span>}
    {period && <span className={priceMetaClasses}>{period}</span>}
  </Stack>
);
