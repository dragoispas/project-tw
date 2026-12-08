import type { FloatingContentDefaults } from '@lib/floating';

export const dropdownMenuContentDefaults: FloatingContentDefaults = {
  side: 'bottom',
  align: 'start',
  sideOffset: 4,
  alignOffset: 0,
  collisionPadding: 8,
  arrow: false,
};

/** Lines the first sub item up with the sub trigger, past the panel padding. */
export const dropdownMenuSubContentDefaults: FloatingContentDefaults = {
  side: 'right',
  align: 'start',
  sideOffset: 2,
  alignOffset: -4,
  collisionPadding: 8,
  arrow: false,
};

export const dropdownMenuSubDelays = { openDelay: 100, closeDelay: 150 };
