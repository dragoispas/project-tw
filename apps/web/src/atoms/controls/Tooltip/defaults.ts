import type { FloatingContentDefaults } from '@lib/floating';

export const tooltipContentDefaults: FloatingContentDefaults = {
  side: 'top',
  align: 'center',
  sideOffset: 8,
  alignOffset: 0,
  collisionPadding: 8,
  arrow: true,
};

export const tooltipDelays = { openDelay: 300, closeDelay: 100 };
