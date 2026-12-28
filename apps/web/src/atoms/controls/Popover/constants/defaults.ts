import type { FloatingContentDefaults } from '@lib/floating';

import type { PopoverMode } from '../types';

export const POPOVER_MODE_DEFAULT = 'auto' as const satisfies PopoverMode;

export const POPOVER_CONTENT_DEFAULTS: FloatingContentDefaults = {
  side: 'bottom',
  align: 'start',
  sideOffset: 8,
  alignOffset: 0,
  collisionPadding: 8,
  arrow: false,
};
