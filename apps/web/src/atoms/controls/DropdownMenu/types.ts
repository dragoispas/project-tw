import type { HTMLAttributes, ReactNode } from 'react';

import type {
  FloatingContentProps,
  FloatingTriggerElement,
} from '@lib/floating';

export interface DropdownMenuProps {
  /** Opens the menu on mount. */
  defaultOpen?: boolean;
  /** Activating an item closes the menu. An item's own `closeOnSelect` wins. Defaults to `true`. */
  closeOnSelect?: boolean;
  /** Arrow keys wrap from the last item to the first and back. Defaults to `true`. */
  loop?: boolean;
  /** Called with the new state when the trigger, an item, Escape, or an outside press opens or closes the menu. */
  onOpenChange?: (open: boolean) => void;
  children?: ReactNode;
}

export interface DropdownMenuTriggerProps {
  /** One focusable element that passes props and `ref` on, such as `Button`. */
  children: FloatingTriggerElement;
}

/**
 * Content defaults: bottom side, start aligned, 4px side offset, 8px collision padding.
 * Sub content defaults: right side, start aligned, 2px side offset, -4px align offset.
 */
export interface DropdownMenuContentProps
  extends
    Omit<FloatingContentProps, 'arrow'>,
    Omit<HTMLAttributes<HTMLDivElement>, 'role'> {}

export interface DropdownMenuItemProps extends Omit<
  HTMLAttributes<HTMLElement>,
  'onSelect'
> {
  /** Renders the item as a link. */
  href?: string;
  disabled?: boolean;
  /** Overrides the menu's `closeOnSelect` for this item. */
  closeOnSelect?: boolean;
  /** Passed to `onSelect`. */
  value?: string;
  icon?: ReactNode;
  target?: string;
  rel?: string;
  download?: string | boolean;
  /** Called with the item's `value` when it is activated. */
  onSelect?: (value?: string) => void;
}

export type DropdownMenuPartProps = HTMLAttributes<HTMLElement>;

export interface DropdownMenuLabelProps extends HTMLAttributes<HTMLDivElement> {
  /** Indents the text to line up with items that have an icon. */
  inset?: boolean;
}

export interface DropdownMenuSubProps {
  /** Milliseconds between the pointer entering the sub trigger and the submenu opening. Defaults to 100. */
  openDelay?: number;
  /** Milliseconds between the pointer leaving the submenu and it closing. Defaults to 150. */
  closeDelay?: number;
  children?: ReactNode;
}

export interface DropdownMenuSubTriggerProps extends Omit<
  HTMLAttributes<HTMLButtonElement>,
  'onSelect'
> {
  disabled?: boolean;
  /** Indents the text to line up with items that have an icon. */
  inset?: boolean;
  value?: string;
  icon?: ReactNode;
}
