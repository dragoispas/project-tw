import { useClick, useInteractions, useRole } from '@floating-ui/react';
import { useMemo, useState } from 'react';

import { resolvePopoverPresentation } from '@atoms/controls/Popover/presentation';
import type { PopoverMode } from '@atoms/controls/Popover/types';
import { useFloatingDismiss, useFloatingRoot } from '@lib/floating';
import type { PopoverContextValue } from './context';

interface UsePopoverOptions {
  defaultOpen: boolean;
  mode: PopoverMode;
  onOpenChange?: (open: boolean) => void;
}

/**
 * Open state for one popover, and how it presents. `auto` is resolved when it opens and kept while
 * it is open, so resizing the window does not swap a floating panel for a dialog under the user.
 */
export function usePopover({
  defaultOpen,
  mode,
  onOpenChange,
}: UsePopoverOptions): PopoverContextValue {
  const [presentation, setPresentation] = useState(() =>
    resolvePopoverPresentation(mode),
  );
  const root = useFloatingRoot({
    defaultOpen,
    onOpenChange: (open) => {
      if (open) setPresentation(resolvePopoverPresentation(mode));
      onOpenChange?.(open);
    },
  });
  const click = useClick(root.context);
  // A dialog dismisses itself.
  const dismiss = useFloatingDismiss(root.context, {
    enabled: presentation === 'popover',
  });
  const role = useRole(root.context, { role: 'dialog' });
  const interactions = useInteractions([click, dismiss, role]);

  return useMemo(
    () => ({ ...root, ...interactions, presentation }),
    [root, interactions, presentation],
  );
}
