import type { FloatingContentDefaults } from '@lib/floating';

export const DROPDOWN_MENU_CONTENT_DEFAULTS: FloatingContentDefaults = {
  side: 'bottom',
  align: 'start',
  sideOffset: 4,
  alignOffset: 0,
  collisionPadding: 8,
  arrow: false,
};

/** Lines the first sub item up with the sub trigger, past the panel padding. */
export const DROPDOWN_MENU_SUB_CONTENT_DEFAULTS: FloatingContentDefaults = {
  side: 'right',
  align: 'start',
  sideOffset: 2,
  alignOffset: -4,
  collisionPadding: 8,
  arrow: false,
};
