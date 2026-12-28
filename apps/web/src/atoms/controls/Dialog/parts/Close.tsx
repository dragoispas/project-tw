import { IconX } from '@tabler/icons-react';
import { cn } from 'cn';
import { useContext } from 'react';

import { DIALOG_CLOSE_LABEL } from '@atoms/controls/Dialog/constants';
import {
  dialogCloseClasses,
  dialogCloseIconClasses,
} from '@atoms/controls/Dialog/styles';
import type { DialogCloseProps } from '@atoms/controls/Dialog/types';
import { DialogContext } from './context';

/** Sits at the panel's top end, wherever this button is written inside the content. */
export const DialogClose = ({
  label = DIALOG_CLOSE_LABEL,
  className,
  children,
  onClick,
  ...rest
}: DialogCloseProps) => {
  const dialog = useContext(DialogContext);

  return (
    <button
      type='button'
      data-dialog-close
      aria-label={label}
      className={cn(dialogCloseClasses, className)}
      onClick={(event) => {
        onClick?.(event);

        if (!event.defaultPrevented) {
          dialog?.requestClose('close');
        }
      }}
      {...rest}
    >
      {children ?? (
        <IconX className={dialogCloseIconClasses} aria-hidden='true' />
      )}
    </button>
  );
};

DialogClose.displayName = 'Dialog.Close';
