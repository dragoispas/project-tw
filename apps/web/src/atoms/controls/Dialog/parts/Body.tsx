import { cn } from 'cn';

import { dialogBodyClasses } from '@atoms/controls/Dialog/styles';
import type { DialogPartProps } from '@atoms/controls/Dialog/types';

export const DialogBody = ({
  className,
  children,
  ...rest
}: DialogPartProps) => (
  <div data-dialog-body className={cn(dialogBodyClasses, className)} {...rest}>
    {children}
  </div>
);

DialogBody.displayName = 'Dialog.Body';
