import { popoverDesktopQuery } from './defaults';
import type { PopoverMode } from './types';

export type PopoverPresentation = 'popover' | 'dialog';

/** Wide screens keep the floating panel. Narrow screens open a dialog. */
export function isPopoverDesktop() {
  return typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function'
    ? window.matchMedia(popoverDesktopQuery).matches
    : true;
}

export function resolvePopoverPresentation(
  mode: PopoverMode,
  desktop = isPopoverDesktop(),
): PopoverPresentation {
  if (mode === 'dialog') {
    return 'dialog';
  }

  if (mode === 'popover') {
    return 'popover';
  }

  return desktop ? 'popover' : 'dialog';
}
