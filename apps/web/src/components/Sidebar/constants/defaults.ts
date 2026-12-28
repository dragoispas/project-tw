import type { FloatingContentDefaults } from '@lib/floating';

export const SIDEBAR_DEFAULTS = {
  collapsed: false,
  label: 'Sidebar',
  toggleLabel: 'Toggle sidebar',
};

/** The flyout opens to the right of the rail, lined up with its row. */
export const SIDEBAR_FLYOUT_DEFAULTS: FloatingContentDefaults = {
  side: 'right',
  align: 'start',
  sideOffset: 8,
  alignOffset: 0,
  collisionPadding: 8,
  arrow: false,
};
