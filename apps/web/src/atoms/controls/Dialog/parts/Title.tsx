import { cn } from 'cn';
import { useContext, useEffect, useId } from 'react';

import { dialogTitleClasses } from '@atoms/controls/Dialog/styles';
import type { DialogTitleProps } from '@atoms/controls/Dialog/types';
import { DialogContext } from './context';

export const DialogTitle = ({
  id,
  className,
  children,
  ...rest
}: DialogTitleProps) => {
  const dialog = useContext(DialogContext);
  const generatedId = useId();
  const titleId = id ?? generatedId;
  const setTitleId = dialog?.setTitleId;

  // Names the dialog after its own title.
  useEffect(() => {
    setTitleId?.(titleId);

    return () => setTitleId?.(undefined);
  }, [setTitleId, titleId]);

  return (
    <h2
      id={titleId}
      data-dialog-title
      className={cn(dialogTitleClasses, className)}
      {...rest}
    >
      {children}
    </h2>
  );
};

DialogTitle.displayName = 'Dialog.Title';
