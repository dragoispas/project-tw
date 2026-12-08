import { cn } from 'cn';
import type { ComponentProps } from 'react';

export const ListItemTitle = ({ className, ...rest }: ComponentProps<'h3'>) => {
  return (
    <h3
      className={cn(
        'font-heading text-xl font-bold leading-tight text-foreground',
        className,
      )}
      {...rest}
    />
  );
};

ListItemTitle.displayName = 'ListItem.Title';
