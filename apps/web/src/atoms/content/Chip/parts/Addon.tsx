import { cn } from 'cn';

import { Stack } from '@atoms/structure/Stack';
import { chipAddonClasses } from '@atoms/content/Chip/styles';
import type { ChipAddonProps } from '@atoms/content/Chip/types';

export const ChipAddon = ({ className, children, ...rest }: ChipAddonProps) => (
  <Stack
    as='span'
    direction='row'
    align='center'
    className={cn(chipAddonClasses, className)}
    {...rest}
  >
    {children}
  </Stack>
);

ChipAddon.displayName = 'Chip.Addon';
