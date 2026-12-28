import { cn } from 'cn';

import { Text } from '@atoms/content/Text';
import type { ToastTitleProps } from '@atoms/controls/Toast/types';

export const ToastTitle = ({
  className,
  children,
  ...rest
}: ToastTitleProps) => (
  <Text
    variant='bodySm'
    className={cn('font-semibold leading-snug', className)}
    {...rest}
  >
    {children}
  </Text>
);

ToastTitle.displayName = 'Toast.Title';
