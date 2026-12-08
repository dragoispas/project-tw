import type { HTMLAttributes, ReactNode } from 'react';

import type {
  FloatingContentProps,
  FloatingTriggerElement,
} from '@lib/floating';

/**
 * What opening does. `auto` floats from the `md` breakpoint up and opens a dialog below it.
 * `popover` always floats. `dialog` always opens a dialog.
 */
export type PopoverMode = 'auto' | 'popover' | 'dialog';

export interface PopoverProps {
  /** Opens the panel on mount. */
  defaultOpen?: boolean;
  /** Defaults to `auto`. Resolved each time the popover opens. */
  mode?: PopoverMode;
  /** Called with the new state when the trigger, Escape, or an outside press opens or closes the panel. */
  onOpenChange?: (open: boolean) => void;
  children?: ReactNode;
}

export interface PopoverTriggerProps {
  /** One focusable element that passes props and `ref` on, such as `Button`. */
  children: FloatingTriggerElement;
}

/**
 * Defaults: bottom side, start aligned, 8px offset, 8px collision padding, no arrow. A dialog
 * ignores the placement props. Name the panel with `aria-label` or `aria-labelledby`.
 */
export interface PopoverContentProps
  extends FloatingContentProps, HTMLAttributes<HTMLDivElement> {}
