import type { DialogContentProps, DialogProps } from '../types';

export const DIALOG_DEFAULTS = {
  open: false,
  closeOnOutsideClick: true,
  closeOnEscape: true,
  role: 'dialog',
  restoreFocus: true,
} as const satisfies Pick<
  Required<DialogProps>,
  'open' | 'closeOnOutsideClick' | 'closeOnEscape' | 'role' | 'restoreFocus'
>;

export const DIALOG_CONTENT_DEFAULTS = {
  variant: 'standard',
  size: 'md',
  placement: 'center',
} as const satisfies Required<
  Pick<DialogContentProps, 'variant' | 'size' | 'placement'>
>;
