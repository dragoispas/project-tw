import type { SwitchError } from '@atoms/inputs/Switch/types';

interface SwitchFieldInput {
  id: string;
  label?: string;
  helperText?: string;
  error?: SwitchError;
  disabled?: boolean;
}

export interface SwitchField {
  /** Label, helper, or error is set, so the switch renders inside the field row. */
  hasField: boolean;
  helperId: string;
  errorId: string;
  describedBy?: string;
  disabled: boolean;
}

export function switchField({
  id,
  label,
  helperText,
  error,
  disabled,
}: SwitchFieldInput): SwitchField {
  const helperId = `${id}-helper`;
  const errorId = `${id}-error`;
  const hasField = Boolean(label || helperText || error);
  const describedBy = hasField
    ? [helperText && helperId, error?.message && errorId]
        .filter(Boolean)
        .join(' ') || undefined
    : undefined;

  return {
    hasField,
    helperId,
    errorId,
    describedBy,
    disabled: Boolean(disabled),
  };
}
