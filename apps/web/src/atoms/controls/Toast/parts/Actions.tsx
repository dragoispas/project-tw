import { cn } from 'cn';

import { Stack } from '@atoms/structure/Stack';
import type { ToastActionsProps } from '@atoms/controls/Toast/types';

export const ToastActions = ({
  className,
  children,
  ...rest
}: ToastActionsProps) => (
  <Stack
    direction='row'
    align='center'
    wrap
    gap='sm'
    className={cn('mt-2', className)}
    {...rest}
  >
    {children}
  </Stack>
);

ToastActions.displayName = 'Toast.Actions';
