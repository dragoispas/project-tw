import { cn } from 'cn';
import { useId, type CSSProperties } from 'react';

import { Stack } from '@atoms/structure/Stack';
import {
  errorMessageClasses,
  helperTextClasses,
  labelClasses,
  textFieldRootClasses,
} from '@atoms/inputs/TextField/styles';
import { textAreaBaseClasses, textAreaClasses } from './styles';
import type { TextAreaProps } from './types';

export const TextArea = ({
  variant = 'outline',
  label,
  helperText,
  error,
  rows = 3,
  autosize = true,
  id,
  className,
  classNames,
  style,
  ...rest
}: TextAreaProps) => {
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

      <textarea
        id={inputId}
        rows={rows}
        className={cn(
          textAreaBaseClasses,
          textAreaClasses(variant, Boolean(error), autosize),
          classNames?.input,
          className,
        )}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        style={{ ...style, '--textarea-rows': rows } as CSSProperties}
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
