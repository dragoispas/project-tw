import type { DialogContentProps, DialogProps } from './types';

export const dialogDefaults = {
  open: false,
  closeOnOutsideClick: true,
  closeOnEscape: true,
  role: 'dialog',
  restoreFocus: true,
} as const satisfies Pick<
  Required<DialogProps>,
  'open' | 'closeOnOutsideClick' | 'closeOnEscape' | 'role' | 'restoreFocus'
>;

export const dialogContentDefaults = {
  variant: 'standard',
  size: 'md',
  placement: 'center',
} as const satisfies Required<
  Pick<DialogContentProps, 'variant' | 'size' | 'placement'>
>;

export const dialogCloseLabel = 'Close';
