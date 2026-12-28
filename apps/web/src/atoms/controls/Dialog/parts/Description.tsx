import { cn } from 'cn';
import { useContext, useEffect, useId } from 'react';

import { dialogDescriptionClasses } from '@atoms/controls/Dialog/styles';
import type { DialogDescriptionProps } from '@atoms/controls/Dialog/types';
import { DialogContext } from './context';

export const DialogDescription = ({
  id,
  className,
  children,
  ...rest
}: DialogDescriptionProps) => {
  const dialog = useContext(DialogContext);
  const generatedId = useId();
  const descriptionId = id ?? generatedId;
  const setDescriptionId = dialog?.setDescriptionId;

  // Describes the dialog with its own description.
  useEffect(() => {
    setDescriptionId?.(descriptionId);

    return () => setDescriptionId?.(undefined);
  }, [setDescriptionId, descriptionId]);

  return (
    <p
      id={descriptionId}
      data-dialog-description
      className={cn(dialogDescriptionClasses, className)}
      {...rest}
    >
      {children}
    </p>
  );
};

DialogDescription.displayName = 'Dialog.Description';
