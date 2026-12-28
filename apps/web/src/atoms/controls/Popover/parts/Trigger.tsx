import type { PopoverTriggerProps } from '@atoms/controls/Popover/types';
import { FloatingTrigger } from '@lib/floating';
import { usePopoverContext } from './context';

export const PopoverTrigger = ({ children }: PopoverTriggerProps) => {
  const popover = usePopoverContext();

  return <FloatingTrigger host={popover}>{children}</FloatingTrigger>;
};

PopoverTrigger.displayName = 'Popover.Trigger';
