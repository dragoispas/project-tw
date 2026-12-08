import type { ButtonHTMLAttributes, ReactNode } from 'react';

/** `filled` = solid muted fill, `outline` = bordered box, `text` = underline only. */
export type SelectVariant = 'filled' | 'outline' | 'text';

/** Its presence marks the field invalid; `message` additionally renders below the field. */
export interface SelectError {
  message?: string;
}

/** Class overrides merged after each part's built-in styling. */
export interface SelectClassNames {
  root?: string;
  label?: string;
  trigger?: string;
  value?: string;
  chevron?: string;
  content?: string;
  option?: string;
  helperText?: string;
  errorMessage?: string;
}

export interface SelectProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'value' | 'defaultValue' | 'name' | 'disabled' | 'children'
> {
  variant?: SelectVariant;
  label?: string;
  helperText?: string;
  error?: SelectError;
  placeholder?: string;
  /** Submitted with the form through a hidden input. */
  name?: string;
  disabled?: boolean;
  classNames?: SelectClassNames;
  /** Applied to the combobox trigger, so `<Select className="..." />` behaves like the other inputs. */
  className?: string;
  value?: string;
  defaultValue?: string;
  /** Called when the user picks a different option. A new controlled `value` does not call it. */
  onValueChange?: (value: string) => void;
  /** `Select.Option` elements, directly or inside fragments. */
  children?: ReactNode;
}

export interface SelectOptionProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'value' | 'disabled'
> {
  value: string;
  disabled?: boolean;
  /** Shown before the label, in the list and in the trigger while selected. */
  icon?: ReactNode;
  className?: string;
}
