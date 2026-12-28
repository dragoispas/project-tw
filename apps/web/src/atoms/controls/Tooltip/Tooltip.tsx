import { TOOLTIP_DELAYS } from './constants';
import {
  TooltipContent,
  TooltipContext,
  TooltipTrigger,
  useTooltip,
} from './parts';
import type { TooltipProps } from './types';

const TooltipRoot = ({
  defaultOpen = false,
  openDelay = TOOLTIP_DELAYS.openDelay,
  closeDelay = TOOLTIP_DELAYS.closeDelay,
  onOpenChange,
  children,
}: TooltipProps) => {
  const tooltip = useTooltip({
    defaultOpen,
    openDelay,
    closeDelay,
    onOpenChange,
  });

  return (
    <TooltipContext.Provider value={tooltip}>{children}</TooltipContext.Provider>
  );
};

TooltipRoot.displayName = 'Tooltip';

export const Tooltip = Object.assign(TooltipRoot, {
  Trigger: TooltipTrigger,
  Content: TooltipContent,
});
