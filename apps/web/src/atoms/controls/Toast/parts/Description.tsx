import { cn } from 'cn';

import { Text } from '@atoms/content/Text';
import type { ToastDescriptionProps } from '@atoms/controls/Toast/types';

export const ToastDescription = ({
  className,
  children,
  ...rest
}: ToastDescriptionProps) => (
  <Text
    variant='bodySm'
    color='muted'
    className={cn('leading-snug', className)}
    {...rest}
  >
    {children}
  </Text>
);

ToastDescription.displayName = 'Toast.Description';
