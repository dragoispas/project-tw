import { cn } from 'cn';
import { useId } from 'react';

import { Stack } from '@atoms/structure/Stack';
import {
  errorMessageClasses,
  helperTextClasses,
  labelClasses,
  textFieldBaseClasses,
  textFieldClasses,
  textFieldRootClasses,
} from './styles';
import type { TextFieldProps } from './types';

export const TextField = ({
  variant = 'outline',
  type = 'text',
  label,
  helperText,
  error,
  id,
  className,
  classNames,
  ...rest
}: TextFieldProps) => {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const helperId = `${inputId}-helper`;
  const errorId = `${inputId}-error`;

  const describedBy =
    [helperText && helperId, error?.message && errorId]
      .filter(Boolean)
      .join(' ') || undefined;

  return (
    <div className={cn(textFieldRootClasses, classNames?.root)}>
      {(label || helperText) && (
        <Stack>
          {label && (
            <label
              htmlFor={inputId}
              className={cn(labelClasses, classNames?.label)}
            >
              {label}
            </label>
          )}
          {helperText && (
            <p
              id={helperId}
              className={cn(helperTextClasses, classNames?.helperText)}
            >
              {helperText}
            </p>
          )}
        </Stack>
      )}

      <input
        id={inputId}
        type={type}
        className={cn(
          textFieldBaseClasses,
          textFieldClasses(variant, Boolean(error)),
          classNames?.input,
          className,
        )}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        {...rest}
      />
      <p
        id={errorId}
        className={cn(errorMessageClasses, classNames?.errorMessage)}
      >
        {error?.message}
      </p>
    </div>
  );
};
