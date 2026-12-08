import type { HTMLAttributes, ReactNode } from 'react';

import type {
  FloatingContentProps,
  FloatingTriggerElement,
} from '@lib/floating';

export interface TooltipProps {
  /** Opens the tooltip on mount. */
  defaultOpen?: boolean;
  /** Milliseconds the pointer rests on the trigger before the tooltip opens. Keyboard focus opens it at once. */
  openDelay?: number;
  /** Milliseconds after the pointer leaves the trigger and tooltip before it closes. */
  closeDelay?: number;
  /** Called with the new state when hover, focus, a press, or Escape opens or closes the tooltip. */
  onOpenChange?: (open: boolean) => void;
  children?: ReactNode;
}

export interface TooltipTriggerProps {
  /** One focusable element that passes props and `ref` on, such as `Button`. */
  children: FloatingTriggerElement;
}

/** Defaults: top side, centered, 8px offset, 8px collision padding, arrow on. */
export interface TooltipContentProps
  extends FloatingContentProps, HTMLAttributes<HTMLDivElement> {}
