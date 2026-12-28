import { cn } from 'cn';
import type { ComponentProps } from 'react';

export const ListItemDescription = ({
  className,
  ...rest
}: ComponentProps<'div'>) => {
  return (
    <div
      className={cn('text-muted-foreground [&_p+p]:mt-3', className)}
      {...rest}
    />
  );
};

ListItemDescription.displayName = 'ListItem.Description';
