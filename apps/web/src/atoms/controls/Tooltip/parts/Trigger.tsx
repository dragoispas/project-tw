import type { TooltipTriggerProps } from '@atoms/controls/Tooltip/types';
import { FloatingTrigger } from '@lib/floating';
import { useTooltipContext } from './context';

export const TooltipTrigger = ({ children }: TooltipTriggerProps) => {
  const tooltip = useTooltipContext();

  return <FloatingTrigger host={tooltip}>{children}</FloatingTrigger>;
};

TooltipTrigger.displayName = 'Tooltip.Trigger';
