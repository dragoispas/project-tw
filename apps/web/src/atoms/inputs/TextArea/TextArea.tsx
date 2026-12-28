import { cn } from 'cn';
import type { CSSProperties } from 'react';

import { FieldChrome } from '@atoms/utility/FieldChrome';
import { useFieldIds } from '@lib/field';
import { textFieldRootClasses } from '@atoms/inputs/TextField/styles';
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
  const field = useFieldIds({ id, label, helperText, error });

  return (
    <div className={cn(textFieldRootClasses, classNames?.root)}>
      <FieldChrome.Header
        inputId={field.inputId}
        helperId={field.helperId}
        label={label}
        helperText={helperText}
        labelClass={classNames?.label}
        helperClass={classNames?.helperText}
      />

      <textarea
        id={field.inputId}
        rows={rows}
        className={cn(
          textAreaBaseClasses,
          textAreaClasses(variant, Boolean(error), autosize),
          classNames?.input,
          className,
        )}
        aria-invalid={error ? true : undefined}
        aria-describedby={field.describedBy}
        style={{ ...style, '--textarea-rows': rows } as CSSProperties}
        {...rest}
      />
      <FieldChrome.Error
        errorId={field.errorId}
        message={error?.message}
        className={classNames?.errorMessage}
      />
    </div>
  );
};
