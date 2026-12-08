import { popoverModeDefault } from './defaults';
import {
  PopoverContent,
  PopoverContext,
  PopoverTrigger,
  usePopover,
} from './parts';
import type { PopoverProps } from './types';

const PopoverRoot = ({
  defaultOpen = false,
  mode = popoverModeDefault,
  onOpenChange,
  children,
}: PopoverProps) => {
  const popover = usePopover({ defaultOpen, mode, onOpenChange });

  return (
    <PopoverContext.Provider value={popover}>{children}</PopoverContext.Provider>
  );
};

PopoverRoot.displayName = 'Popover';

export const Popover = Object.assign(PopoverRoot, {
  Trigger: PopoverTrigger,
  Content: PopoverContent,
});
