import { Dialog } from '@atoms/controls/Dialog';
import type { PopoverContentProps } from '@atoms/controls/Popover/types';
import { usePopoverContext } from './context';

/** The same content in a `Dialog`, for narrow screens. */
export const PopoverDialog = ({
  // A dialog is not placed against the trigger.
  side: _side,
  align: _align,
  sideOffset: _sideOffset,
  alignOffset: _alignOffset,
  collisionPadding: _collisionPadding,
  arrow: _arrow,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  ...rest
}: PopoverContentProps) => {
  const { context } = usePopoverContext();

  return (
    <Dialog
      id={context.floatingId}
      open={context.open}
      onOpenChange={(open) => context.onOpenChange(open)}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
    >
      <Dialog.Backdrop />
      <Dialog.Content {...rest} />
    </Dialog>
  );
};

PopoverDialog.displayName = 'Popover.Dialog';
