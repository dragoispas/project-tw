import { cn } from 'cn';

import { FieldChrome } from '@atoms/utility/FieldChrome';
import { useFieldIds } from '@lib/field';
import {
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

      <input
        id={field.inputId}
        type={type}
        className={cn(
          textFieldBaseClasses,
          textFieldClasses(variant, Boolean(error)),
          classNames?.input,
          className,
        )}
        aria-invalid={error ? true : undefined}
        aria-describedby={field.describedBy}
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
