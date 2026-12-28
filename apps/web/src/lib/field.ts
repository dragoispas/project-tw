import { useId } from 'react';

/** Its presence marks the field invalid; `message` additionally renders below the field. */
export interface FieldError {
  message?: string;
}

/** Atom `error` prop from a react-hook-form message. Empty messages stay unset. */
export function fieldError(message?: string): FieldError | undefined {
  return message ? { message } : undefined;
}

interface FieldIdsInput {
  id?: string;
  label?: string;
  helperText?: string;
  error?: FieldError;
}

export interface FieldIds {
  inputId: string;
  helperId: string;
  errorId: string;
  describedBy?: string;
  /** Label or helper text is set, so the header stack renders. */
  hasHeader: boolean;
  /** Label, helper, or error is set. Switch uses this to choose the field row. */
  hasField: boolean;
}

/** Ids, `aria-describedby`, and whether the field chrome is present. */
export function useFieldIds({
  id,
  label,
  helperText,
  error,
}: FieldIdsInput): FieldIds {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const helperId = `${inputId}-helper`;
  const errorId = `${inputId}-error`;
  const describedBy =
    [helperText && helperId, error?.message && errorId]
      .filter(Boolean)
      .join(' ') || undefined;

  return {
    inputId,
    helperId,
    errorId,
    describedBy,
    hasHeader: Boolean(label || helperText),
    hasField: Boolean(label || helperText || error),
  };
}
