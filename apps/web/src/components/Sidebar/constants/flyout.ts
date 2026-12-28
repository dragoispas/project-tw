import type { FloatingContentDefaults } from '@lib/floating';

/**
 * A flyout is placed against its trigger row, which sits inside the rail's `p-2` padding and the
 * simple frame on the right. `sideOffset` is the gap from the rail, so the placement adds this
 * much to clear it. A wider frame on the sidebar needs this raised by the extra thickness.
 */
export const SIDEBAR_RAIL_INSET = 12;

/** The flyout opens to the right of the rail, lined up with its row. */
export const SIDEBAR_FLYOUT_DEFAULTS: FloatingContentDefaults = {
  side: 'right',
  align: 'start',
  sideOffset: 8,
  alignOffset: 0,
  collisionPadding: 8,
  arrow: false,
};

export const SIDEBAR_FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
