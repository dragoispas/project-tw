import type {
  ButtonHTMLAttributes,
  DialogHTMLAttributes,
  HTMLAttributes,
} from 'react';

import type { CardVariant } from '@atoms/structure/Card';

/** `alertdialog` is for a dialog that interrupts to ask for a decision. */
export type DialogRole = 'dialog' | 'alertdialog';

/** The card surfaces: `standard`, `glass`, or `custom` with no built-in fill. */
export type DialogVariant = CardVariant;

export type DialogSize = 'sm' | 'md' | 'lg' | 'xl' | 'full';

export type DialogPlacement = 'center' | 'top';

/**
 * What asked the dialog to close. `native` is a close the platform made on its own, such as a
 * form with `method="dialog"`.
 */
export type DialogCloseReason = 'escape' | 'outside' | 'close' | 'native';

/** What the visual parts read. `closed` is also the state while the exit transition runs. */
export type DialogState = 'open' | 'closed';

export interface DialogProps extends Omit<
  DialogHTMLAttributes<HTMLDialogElement>,
  'role' | 'open'
> {
  /** Shows the dialog. The parent owns it: change it from `onOpenChange`. */
  open?: boolean;
  /** A press on the backdrop asks to close. Defaults to `true`. */
  closeOnOutsideClick?: boolean;
  /** Escape asks to close. Defaults to `true`. */
  closeOnEscape?: boolean;
  role?: DialogRole;
  /** Focus goes back to the element that had it when the dialog opened. Defaults to `true`. */
  restoreFocus?: boolean;
  /**
   * Called when Escape, a backdrop press, a close button, or the platform asks to close.
   * The dialog stays open until `open` changes.
   */
  onOpenChange?: (open: boolean, reason: DialogCloseReason) => void;
}

export interface DialogContentProps extends HTMLAttributes<HTMLDivElement> {
  variant?: DialogVariant;
  size?: DialogSize;
  placement?: DialogPlacement;
}

export type DialogPartProps = HTMLAttributes<HTMLDivElement>;

export type DialogTitleProps = HTMLAttributes<HTMLHeadingElement>;

export type DialogDescriptionProps = HTMLAttributes<HTMLParagraphElement>;

export interface DialogCloseProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Accessible name of the button. Defaults to `Close`. */
  label?: string;
}

/** What `onOpenChange` reports, as one object. */
export interface DialogOpenChangeDetail {
  open: boolean;
  reason: DialogCloseReason;
}
