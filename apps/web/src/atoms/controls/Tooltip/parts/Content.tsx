import { cn } from 'cn';

import { tooltipContentDefaults } from '@atoms/controls/Tooltip/defaults';
import type { TooltipContentProps } from '@atoms/controls/Tooltip/types';
import { FloatingPanel } from '@lib/floating';
import { useTooltipContext } from './context';

export const TooltipContent = ({ className, ...rest }: TooltipContentProps) => {
  const tooltip = useTooltipContext();

  return (
    <FloatingPanel
      host={tooltip}
      defaults={tooltipContentDefaults}
      className={cn('max-w-xs px-2 py-1 text-sm', className)}
      {...rest}
    />
  );
};

TooltipContent.displayName = 'Tooltip.Content';
