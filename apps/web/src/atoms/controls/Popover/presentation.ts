import { POPOVER_DESKTOP_QUERY } from './constants';
import type { PopoverMode } from './types';

export type PopoverPresentation = 'popover' | 'dialog';

/** Wide screens keep the floating panel. Narrow screens open a dialog. */
export function isPopoverDesktop() {
  return typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function'
    ? window.matchMedia(POPOVER_DESKTOP_QUERY).matches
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
