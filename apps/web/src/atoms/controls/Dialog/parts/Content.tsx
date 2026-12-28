import { cn } from 'cn';
import { useContext } from 'react';

import { DIALOG_CONTENT_DEFAULTS } from '@atoms/controls/Dialog/constants';
import { dialogContentClasses } from '@atoms/controls/Dialog/styles';
import type { DialogContentProps } from '@atoms/controls/Dialog/types';
import { DialogContext } from './context';

export const DialogContent = ({
  variant = DIALOG_CONTENT_DEFAULTS.variant,
  size = DIALOG_CONTENT_DEFAULTS.size,
  placement = DIALOG_CONTENT_DEFAULTS.placement,
  className,
  children,
  ...rest
}: DialogContentProps) => {
  const dialog = useContext(DialogContext);

  return (
    <div
      data-dialog-content
      data-state={dialog?.state ?? 'closed'}
      className={cn(dialogContentClasses(variant, size, placement), className)}
      {...rest}
    >
      {children}
    </div>
  );
};

DialogContent.displayName = 'Dialog.Content';
