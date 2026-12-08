import type { FloatingContentDefaults } from '@lib/floating';

import type { PopoverMode } from './types';

/** Tailwind's `md` breakpoint. Below it, `mode="auto"` opens a dialog. */
export const popoverDesktopQuery = '(min-width: 768px)';

export const popoverModeDefault = 'auto' as const satisfies PopoverMode;

export const popoverContentDefaults: FloatingContentDefaults = {
  side: 'bottom',
  align: 'start',
  sideOffset: 8,
  alignOffset: 0,
  collisionPadding: 8,
  arrow: false,
};
