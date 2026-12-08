import { useFloatingRootContext } from '@floating-ui/react';
import { useMemo, useRef, useState } from 'react';

import type { FloatingOpenChangeHandler } from './types';

export interface UseFloatingRootOptions {
  defaultOpen?: boolean;
  /** Called once for each change of the open state. */
  onOpenChange?: FloatingOpenChangeHandler;
}

/**
 * Owns the open state and the trigger and panel elements of one floating panel. Pass `context` to
 * Floating UI's interaction hooks, and close the panel through `context.onOpenChange(false)`.
 */
export function useFloatingRoot({
  defaultOpen = false,
  onOpenChange,
}: UseFloatingRootOptions = {}) {
  const [open, setOpen] = useState(defaultOpen);
  const [reference, setReference] = useState<Element | null>(null);
  const [floating, setFloating] = useState<HTMLElement | null>(null);
  const openRef = useRef(open);

  const context = useFloatingRootContext({
    open,
    onOpenChange: (next, event, reason) => {
      // Several interactions can ask for the same change from one event.
      if (openRef.current === next) return;
      openRef.current = next;
      setOpen(next);
      onOpenChange?.(next, event, reason);
    },
    elements: { reference, floating },
  });

  return useMemo(
    () => ({ context, setReference, setFloating }),
    [context],
  );
}
