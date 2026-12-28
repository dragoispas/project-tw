import { cn } from 'cn';

import { errorMessageClasses } from '@atoms/utility/FieldChrome/styles';
import type { FieldChromeErrorProps } from '@atoms/utility/FieldChrome/types';

/** Reserved error line. The height stays one line when there is no message. */
export const FieldChromeError = ({
  errorId,
  message,
  className,
}: FieldChromeErrorProps) => (
  <p id={errorId} className={cn(errorMessageClasses, className)}>
    {message}
  </p>
);

FieldChromeError.displayName = 'FieldChrome.Error';
