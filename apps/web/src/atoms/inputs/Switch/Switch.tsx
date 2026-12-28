import { cn } from 'cn';

import { FieldChrome } from '@atoms/utility/FieldChrome';
import { useFieldIds } from '@lib/field';
import { Stack } from '@atoms/structure/Stack';
import { SwitchControl, SwitchOff, SwitchOn } from './parts';
import {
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
  const field = useFieldIds({ id, label, helperText, error });
  const control = {
    color,
    size,
    invalid: Boolean(error),
    thumbClass: classNames?.thumb,
    children,
    input: {
      id: field.inputId,
      disabled: Boolean(disabled),
      'aria-describedby': field.hasField ? field.describedBy : undefined,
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
        <FieldChrome.Header
          inputId={field.inputId}
          helperId={field.helperId}
          label={label}
          helperText={helperText}
          labelClass={cn(switchLabelClasses, classNames?.label)}
          helperClass={cn(switchHelperTextClasses, classNames?.helperText)}
          className='min-w-0'
        />
        <SwitchControl {...control} className={classNames?.track} />
      </Stack>
      <FieldChrome.Error
        errorId={field.errorId}
        message={error?.message}
        className={classNames?.errorMessage}
      />
    </div>
  );
};

export const Switch = Object.assign(SwitchRoot, {
  Off: SwitchOff,
  On: SwitchOn,
});
