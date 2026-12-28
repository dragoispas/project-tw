import type { ToasterProps } from '../types';

export const TOASTER_DEFAULTS = {
  position: 'bottom-right',
  closeButton: true,
  duration: 4000,
  visibleToasts: 3,
} as const satisfies Required<
  Pick<ToasterProps, 'position' | 'closeButton' | 'duration' | 'visibleToasts'>
>;
