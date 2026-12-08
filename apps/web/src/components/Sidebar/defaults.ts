import type { FloatingContentDefaults } from '@lib/floating';

export const sidebarDefaults = {
  collapsed: false,
  label: 'Sidebar',
  toggleLabel: 'Toggle sidebar',
};

/**
 * A flyout is placed against its trigger row, which sits inside the rail's `p-2` padding and 1px
 * border. `sideOffset` is the gap from the rail, so the placement adds this much to clear it.
 */
export const sidebarRailInset = 9;

/** The flyout opens to the right of the rail, lined up with its row. */
export const sidebarFlyoutDefaults: FloatingContentDefaults = {
  side: 'right',
  align: 'start',
  sideOffset: 8,
  alignOffset: 0,
  collisionPadding: 8,
  arrow: false,
};
