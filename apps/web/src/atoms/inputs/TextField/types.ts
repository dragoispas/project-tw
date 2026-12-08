import type { ComponentProps } from 'react';

/** `filled` = solid muted fill, `outline` = bordered box, `text` = underline only. */
export type TextFieldVariant = 'filled' | 'outline' | 'text';

/** Text-like input types only; the styling assumes a single-line text box. */
export type TextFieldType =
  | 'text'
  | 'email'
  | 'password'
  | 'number'
  | 'search'
  | 'tel'
  | 'url'
  | 'date'
  | 'datetime-local'
  | 'month'
  | 'time'
  | 'week';

/** Its presence marks the field invalid; `message` additionally renders below the field. */
export interface TextFieldError {
  message?: string;
}

/** Class overrides merged after each part's built-in styling. */
export interface TextFieldClassNames {
  root?: string;
  label?: string;
  input?: string;
  helperText?: string;
  errorMessage?: string;
}

export interface TextFieldProps extends Omit<ComponentProps<'input'>, 'type' | 'size'> {
  variant?: TextFieldVariant;
  type?: TextFieldType;
  label?: string;
  helperText?: string;
  error?: TextFieldError;
  classNames?: TextFieldClassNames;
  /** Applied to the input, so `<TextField className="..." />` behaves like a plain input. */
  className?: string;
}
