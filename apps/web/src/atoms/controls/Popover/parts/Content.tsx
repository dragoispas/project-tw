import { cn } from 'cn';

import { popoverContentDefaults } from '@atoms/controls/Popover/defaults';
import type { PopoverContentProps } from '@atoms/controls/Popover/types';
import { FloatingPanel } from '@lib/floating';
import { usePopoverContext } from './context';
import { PopoverDialog } from './DialogPresentation';

export const PopoverContent = ({ className, ...rest }: PopoverContentProps) => {
  const popover = usePopoverContext();

  if (popover.presentation === 'dialog') {
    return <PopoverDialog className={className} {...rest} />;
  }

  return (
    <FloatingPanel
      host={popover}
      defaults={popoverContentDefaults}
      focusManager={{ modal: false }}
      className={cn('max-w-(--floating-available-width) p-4', className)}
      {...rest}
    />
  );
};

PopoverContent.displayName = 'Popover.Content';
