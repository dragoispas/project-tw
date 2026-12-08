import {
  safePolygon,
  useFocus,
  useHover,
  useInteractions,
  useRole,
} from '@floating-ui/react';
import { useMemo } from 'react';

import type { TooltipProps } from '@atoms/controls/Tooltip/types';
import { useFloatingDismiss, useFloatingRoot } from '@lib/floating';

type UseTooltipOptions = Required<
  Pick<TooltipProps, 'defaultOpen' | 'openDelay' | 'closeDelay'>
> &
  Pick<TooltipProps, 'onOpenChange'>;

/**
 * Opens on hover after `openDelay` and at once on keyboard focus. The pointer can cross to the
 * tooltip without closing it. A press on the trigger, an outside press, or Escape closes it.
 */
export function useTooltip({
  defaultOpen,
  openDelay,
  closeDelay,
  onOpenChange,
}: UseTooltipOptions) {
  const root = useFloatingRoot({ defaultOpen, onOpenChange });
  const hover = useHover(root.context, {
    delay: { open: openDelay, close: closeDelay },
    mouseOnly: true,
    move: false,
    handleClose: safePolygon(),
  });
  const focus = useFocus(root.context);
  const dismiss = useFloatingDismiss(root.context, { referencePress: true });
  const role = useRole(root.context, { role: 'tooltip' });
  const interactions = useInteractions([hover, focus, dismiss, role]);

  return useMemo(() => ({ ...root, ...interactions }), [root, interactions]);
}
