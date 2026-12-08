import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  HTMLAttributes,
  ReactNode,
} from 'react';

/** `filled` = solid fill, `outline` = bordered/transparent, `text` = no fill or border. */
export type ButtonVariant = 'filled' | 'outline' | 'text';

/** `custom` applies no built-in color classes, letting `className` fully control appearance. */
export type ButtonColor =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'glass'
  | 'custom';

/**
 * Shared density token for Button and IconButton.
 * Same `size` keeps both controls height-aligned (IconButton uses a matching square box).
 */
export type ButtonSize = 'sm' | 'md' | 'lg';

/**
 * IconButton densities. `xs` is IconButton-only: a 24px square with no text-button twin,
 * for tight chrome such as table headers. `sm` is 40px, `md` 48px, `lg` 56px.
 */
export type IconButtonSize = 'xs' | ButtonSize;

type NativeAttrs = Omit<
  ButtonHTMLAttributes<HTMLButtonElement> &
    AnchorHTMLAttributes<HTMLAnchorElement>,
  'color' | 'type'
>;

export interface ButtonProps extends NativeAttrs {
  variant?: ButtonVariant;
  color?: ButtonColor;
  /** Control density. Defaults to `md` on Button and `sm` on IconButton (40px square). */
  size?: ButtonSize;
  /** The label when the button has no children. */
  text?: string;
  type?: 'button' | 'submit' | 'reset';
  /** Renders a disabled button and ignores `href`. */
  disabled?: boolean;
}

/** `className` styles the addon wrapper. */
export interface ButtonAddonProps extends HTMLAttributes<HTMLSpanElement> {
  children?: ReactNode;
}
