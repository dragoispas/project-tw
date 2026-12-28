import { cn } from 'cn';

import { Stack } from '@atoms/structure/Stack';
import type { ListItemIconProps } from '@atoms/content/ListItem/types';

export const ListItemIcon = ({ className, ...rest }: ListItemIconProps) => (
  <Stack
    direction='row'
    align='center'
    justify='center'
    className={cn(
      'size-12 shrink-0 rounded-lg bg-secondary text-secondary-foreground [&>svg]:size-6',
      className,
    )}
    {...rest}
  />
);

ListItemIcon.displayName = 'ListItem.Icon';
