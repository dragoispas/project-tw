import {
  useDismiss,
  type FloatingRootContext,
  type UseDismissProps,
} from '@floating-ui/react';
import { useEffect } from 'react';

/**
 * `useDismiss`, and an Escape that closes the panel is marked as handled. A `<dialog>` around the
 * panel skips a handled Escape, so it stays open while the panel closes.
 */
export function useFloatingDismiss(
  context: FloatingRootContext,
  props: UseDismissProps = {},
) {
  const { open } = context;
  const guardEscape = props.enabled !== false && props.escapeKey !== false;

  useEffect(() => {
    if (!open || !guardEscape) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !event.isComposing) event.preventDefault();
    };

    document.addEventListener('keydown', onKeyDown, true);
    return () => document.removeEventListener('keydown', onKeyDown, true);
  }, [open, guardEscape]);

  return useDismiss(context, props);
}
