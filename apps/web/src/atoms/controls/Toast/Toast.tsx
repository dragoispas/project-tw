import { cn } from 'cn';

import { Stack } from '@atoms/structure/Stack';
import {
  ToastActions,
  ToastClose,
  ToastContext,
  ToastDescription,
  ToastIcon,
  ToastTitle,
} from './parts';
import type { ToastProps } from './types';

const ToastRoot = ({
  tone = 'default',
  className,
  children,
  ...rest
}: ToastProps) => (
  <ToastContext.Provider value={{ tone }}>
    <Stack
      direction='row'
      align='start'
      data-toast
      data-tone={tone}
      className={cn(
        'surface-paper relative w-full gap-3 rounded-lg border border-border bg-paper p-4 pe-10 font-sans text-paper-foreground shadow-md',
        className,
      )}
      {...rest}
    >
      {children}
    </Stack>
  </ToastContext.Provider>
);

ToastRoot.displayName = 'Toast';

export const Toast = Object.assign(ToastRoot, {
  Icon: ToastIcon,
  Title: ToastTitle,
  Description: ToastDescription,
  Actions: ToastActions,
  Close: ToastClose,
});
