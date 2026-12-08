import { cn } from 'cn';

import { dialogFooterClasses } from '@atoms/controls/Dialog/styles';
import type { DialogPartProps } from '@atoms/controls/Dialog/types';

export const DialogFooter = ({
  className,
  children,
  ...rest
}: DialogPartProps) => (
  <div
    data-dialog-footer
    className={cn(dialogFooterClasses, className)}
    {...rest}
  >
    {children}
  </div>
);

DialogFooter.displayName = 'Dialog.Footer';
