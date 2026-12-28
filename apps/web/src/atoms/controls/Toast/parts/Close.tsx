import { IconX } from '@tabler/icons-react';
import { cn } from 'cn';
import { toast as sonnerToast } from 'sonner';

import { IconButton } from '@atoms/controls/IconButton';
import { TOAST_CLOSE_LABEL } from '@atoms/controls/Toast/constants';
import type { ToastCloseProps } from '@atoms/controls/Toast/types';

export const ToastClose = ({
  toastId,
  label = TOAST_CLOSE_LABEL,
  className,
}: ToastCloseProps) => (
  <IconButton
    size='xs'
    label={label}
    icon={<IconX aria-hidden='true' />}
    className={cn('absolute end-2 top-2', className)}
    onClick={() => {
      sonnerToast.dismiss(toastId);
    }}
  />
);

ToastClose.displayName = 'Toast.Close';
