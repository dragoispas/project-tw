import { cn } from 'cn';
import { Toaster as SonnerToaster } from 'sonner';

import { TOASTER_DEFAULTS } from './constants';
import type { ToasterProps } from './types';

export const Toaster = ({
  position = TOASTER_DEFAULTS.position,
  closeButton = TOASTER_DEFAULTS.closeButton,
  duration = TOASTER_DEFAULTS.duration,
  visibleToasts = TOASTER_DEFAULTS.visibleToasts,
  className,
  ...rest
}: ToasterProps) => (
  <SonnerToaster
    theme='light'
    position={position}
    closeButton={closeButton}
    duration={duration}
    visibleToasts={visibleToasts}
    className={cn('font-sans', className)}
    toastOptions={{
      unstyled: true,
      classNames: {
        toast: 'w-[var(--width)]',
      },
    }}
    {...rest}
  />
);

Toaster.displayName = 'Toaster';
