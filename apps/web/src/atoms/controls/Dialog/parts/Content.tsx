import { cn } from 'cn';
import { useContext } from 'react';

import { dialogContentDefaults } from '@atoms/controls/Dialog/defaults';
import { dialogContentClasses } from '@atoms/controls/Dialog/styles';
import type { DialogContentProps } from '@atoms/controls/Dialog/types';
import { DialogContext } from './context';

export const DialogContent = ({
  variant = dialogContentDefaults.variant,
  size = dialogContentDefaults.size,
  placement = dialogContentDefaults.placement,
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
