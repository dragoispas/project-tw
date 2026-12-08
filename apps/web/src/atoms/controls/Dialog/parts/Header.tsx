import { cn } from 'cn';

import { dialogHeaderClasses } from '@atoms/controls/Dialog/styles';
import type { DialogPartProps } from '@atoms/controls/Dialog/types';

export const DialogHeader = ({
  className,
  children,
  ...rest
}: DialogPartProps) => (
  <div
    data-dialog-header
    className={cn(dialogHeaderClasses, className)}
    {...rest}
  >
    {children}
  </div>
);

DialogHeader.displayName = 'Dialog.Header';
