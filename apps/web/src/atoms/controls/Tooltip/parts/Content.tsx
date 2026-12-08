import { cn } from 'cn';

import { tooltipContentDefaults } from '@atoms/controls/Tooltip/defaults';
import { tooltipPanelClasses } from '@atoms/controls/Tooltip/styles';
import type { TooltipContentProps } from '@atoms/controls/Tooltip/types';
import { FloatingPanel } from '@lib/floating';
import { useTooltipContext } from './context';

export const TooltipContent = ({ className, ...rest }: TooltipContentProps) => {
  const tooltip = useTooltipContext();

  return (
    <FloatingPanel
      host={tooltip}
      defaults={tooltipContentDefaults}
      className={cn(tooltipPanelClasses, className)}
      {...rest}
    />
  );
};

TooltipContent.displayName = 'Tooltip.Content';
