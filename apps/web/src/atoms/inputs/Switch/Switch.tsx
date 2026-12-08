import { cn } from 'cn';
import { useId } from 'react';

import { Stack } from '@atoms/structure/Stack';
import { switchField, SwitchControl, SwitchOff, SwitchOn } from './parts';
import {
  switchErrorMessageClasses,
  switchHelperTextClasses,
  switchLabelClasses,
  switchRootClasses,
} from './styles';
import type { SwitchProps } from './types';

const SwitchRoot = ({
  color = 'primary',
  size = 'md',
  label,
  helperText,
  error,
  disabled,
  id,
  className,
  classNames,
  children,
  ...rest
}: SwitchProps) => {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const field = switchField({
    id: inputId,
    label,
    helperText,
    error,
    disabled,
  });
  const control = {
    color,
    size,
    invalid: Boolean(error),
    thumbClass: classNames?.thumb,
    children,
    input: {
      id: inputId,
      disabled: field.disabled,
      'aria-describedby': field.describedBy,
      ...rest,
    },
  };

  if (!field.hasField) {
    return (
      <SwitchControl
        {...control}
        className={cn(classNames?.track, className)}
      />
    );
  }

  return (
    <div className={cn(switchRootClasses, classNames?.root, className)}>
      <Stack direction='row' align='center' justify='between' gap='md'>
        {(label || helperText) && (
          <Stack className='min-w-0'>
            {label && (
              <label
                htmlFor={inputId}
                className={cn(switchLabelClasses, classNames?.label)}
              >
                {label}
              </label>
            )}
            {helperText && (
              <p
                id={field.helperId}
                className={cn(switchHelperTextClasses, classNames?.helperText)}
              >
                {helperText}
              </p>
            )}
          </Stack>
        )}
        <SwitchControl {...control} className={classNames?.track} />
      </Stack>
      <p
        id={field.errorId}
        className={cn(switchErrorMessageClasses, classNames?.errorMessage)}
      >
        {error?.message}
      </p>
    </div>
  );
};

export const Switch = Object.assign(SwitchRoot, {
  Off: SwitchOff,
  On: SwitchOn,
});
