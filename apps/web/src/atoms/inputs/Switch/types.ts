import type { ComponentProps, HTMLAttributes, ReactNode } from 'react';

/** Track color when checked. `custom` paints no track, so `className` controls it. */
export type SwitchColor =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'glass'
  | 'custom';

/** `sm` is a 36×20 track, `md` 44×24, `lg` 52×28. */
export type SwitchSize = 'sm' | 'md' | 'lg';

/** Its presence marks the switch invalid; `message` additionally renders below the row. */
export interface SwitchError {
  message?: string;
}

/** Class overrides merged after each part's built-in styling. */
export interface SwitchClassNames {
  root?: string;
  label?: string;
  helperText?: string;
  errorMessage?: string;
  track?: string;
  thumb?: string;
}

export interface SwitchProps extends Omit<
  ComponentProps<'input'>,
  'color' | 'size' | 'type' | 'role'
> {
  color?: SwitchColor;
  size?: SwitchSize;
  label?: string;
  helperText?: string;
  error?: SwitchError;
  classNames?: SwitchClassNames;
  /** Applied to the root: the field wrapper, or the track when there is no label, helper, or error. */
  className?: string;
}

/** The track, input, and thumb, rendered inside or without the field chrome. */
export interface SwitchControlProps {
  color: SwitchColor;
  size: SwitchSize;
  invalid: boolean;
  thumbClass?: string;
  className?: string;
  input: ComponentProps<'input'>;
  children?: ReactNode;
}

/** `className` styles the glyph wrapper. */
export interface SwitchGlyphProps extends HTMLAttributes<HTMLSpanElement> {
  children?: ReactNode;
}
