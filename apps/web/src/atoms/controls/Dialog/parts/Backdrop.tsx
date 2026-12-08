import { cn } from 'cn';
import { useContext } from 'react';

import { dialogBackdropClasses } from '@atoms/controls/Dialog/styles';
import type { DialogPartProps } from '@atoms/controls/Dialog/types';
import { DialogContext } from './context';

/** Covers the dialog. Place it as a child of `Dialog`, before or after the content. */
export const DialogBackdrop = ({
  className,
  children,
  ...rest
}: DialogPartProps) => {
  const dialog = useContext(DialogContext);

  return (
    <div
      data-dialog-backdrop
      data-state={dialog?.state ?? 'closed'}
      className={cn(dialogBackdropClasses, className)}
      {...rest}
    >
      {children}
    </div>
  );
};

DialogBackdrop.displayName = 'Dialog.Backdrop';
