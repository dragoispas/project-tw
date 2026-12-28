import { cn } from 'cn';

import { Stack } from '@atoms/structure/Stack';
import {
  helperTextClasses,
  labelClasses,
} from '@atoms/utility/FieldChrome/styles';
import type { FieldChromeHeaderProps } from '@atoms/utility/FieldChrome/types';

/** Label and helper text above a field. Renders nothing when both are absent. */
export const FieldChromeHeader = ({
  inputId,
  helperId,
  label,
  helperText,
  labelClass,
  helperClass,
  className,
}: FieldChromeHeaderProps) => {
  if (!label && !helperText) {
    return null;
  }

  return (
    <Stack className={className}>
      {label && (
        <label htmlFor={inputId} className={cn(labelClasses, labelClass)}>
          {label}
        </label>
      )}
      {helperText && (
        <p id={helperId} className={cn(helperTextClasses, helperClass)}>
          {helperText}
        </p>
      )}
    </Stack>
  );
};

FieldChromeHeader.displayName = 'FieldChrome.Header';
