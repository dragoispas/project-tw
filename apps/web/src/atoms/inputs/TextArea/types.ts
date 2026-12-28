import type { ComponentProps } from 'react';

/** `filled` = solid muted fill, `outline` = bordered box, `text` = underline only. */
export type TextAreaVariant = 'filled' | 'outline' | 'text';

/** Its presence marks the field invalid; `message` additionally renders below the field. */
export interface TextAreaError {
  message?: string;
}

/** Class overrides merged after each part's built-in styling. */
export interface TextAreaClassNames {
  root?: string;
  label?: string;
  input?: string;
  helperText?: string;
  errorMessage?: string;
}

export interface TextAreaProps extends Omit<
  ComponentProps<'textarea'>,
  'rows' | 'cols'
> {
  variant?: TextAreaVariant;
  label?: string;
  helperText?: string;
  error?: TextAreaError;
  /** Height floor in rows; the field grows past it as the user types, never below it. */
  rows?: number;
  /** Opt out of native CSS content sizing, leaving a fixed `rows`-tall scrolling box. */
  autosize?: boolean;
  classNames?: TextAreaClassNames;
  /** Applied to the textarea, so `<TextArea className="..." />` behaves like a plain textarea. */
  className?: string;
}
