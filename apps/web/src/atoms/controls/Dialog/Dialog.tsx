import { cn } from 'cn';

import { dialogDefaults } from './defaults';
import {
  DialogBackdrop,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogContext,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  useDialog,
} from './parts';
import { dialogElementClasses } from './styles';
import type { DialogProps } from './types';

const DialogRoot = ({
  open = dialogDefaults.open,
  closeOnOutsideClick = dialogDefaults.closeOnOutsideClick,
  closeOnEscape = dialogDefaults.closeOnEscape,
  role = dialogDefaults.role,
  restoreFocus = dialogDefaults.restoreFocus,
  onOpenChange,
  className,
  children,
  onPointerDown,
  onClick,
  onCancel,
  onClose,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  'aria-describedby': ariaDescribedBy,
  ...rest
}: DialogProps) => {
  const dialog = useDialog({
    open,
    closeOnOutsideClick,
    closeOnEscape,
    restoreFocus,
    onOpenChange,
  });

  return (
    <DialogContext.Provider value={dialog.context}>
      <dialog
        ref={dialog.ref}
        role={role}
        tabIndex={-1}
        className={cn(dialogElementClasses, className)}
        data-state={dialog.state}
        data-depth={dialog.depth}
        aria-label={ariaLabel}
        aria-labelledby={
          ariaLabelledBy ?? (ariaLabel ? undefined : dialog.titleId)
        }
        aria-describedby={ariaDescribedBy ?? dialog.descriptionId}
        onPointerDown={(event) => {
          onPointerDown?.(event);
          dialog.onPointerDown(event);
        }}
        onClick={(event) => {
          onClick?.(event);
          dialog.onClick(event);
        }}
        onCancel={(event) => {
          onCancel?.(event);
          dialog.onCancel(event);
        }}
        onClose={(event) => {
          onClose?.(event);
          dialog.onClose(event);
        }}
        {...rest}
      >
        {children}
      </dialog>
    </DialogContext.Provider>
  );
};

DialogRoot.displayName = 'Dialog';

export const Dialog = Object.assign(DialogRoot, {
  Backdrop: DialogBackdrop,
  Content: DialogContent,
  Header: DialogHeader,
  Body: DialogBody,
  Footer: DialogFooter,
  Title: DialogTitle,
  Description: DialogDescription,
  Close: DialogClose,
});
