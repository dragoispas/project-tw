import { useClick, useInteractions } from '@floating-ui/react';
import { useCallback, useEffect, useMemo, useState, type KeyboardEvent } from 'react';

import { SIDEBAR_FOCUSABLE_SELECTOR } from '@components/Sidebar/constants';
import { useFloatingDismiss, useFloatingRoot } from '@lib/floating';
import { useSidebarContext } from '../parts/context';

interface UseFlyoutOptions {
  /** The section's id, for telling which flyout the sidebar has open. */
  id: string;
  /**
   * The flyout may open. False while the inline panel is still easing shut on the rail, so a
   * press cannot open a flyout that is not mounted yet.
   */
  enabled?: boolean;
}

/**
 * The flyout of one section. It only exists on the rail: the trigger opens it on press, and Escape
 * or a press or focus outside it closes it. Opening one closes any other, and expanding the
 * sidebar closes it.
 *
 * A mouse open leaves focus on the trigger. A keyboard open moves focus to the first item, and so
 * does ArrowDown from the trigger.
 */
export function useFlyout({ id, enabled }: UseFlyoutOptions) {
  const { collapsed, flyout, setFlyout } = useSidebarContext();
  const flyoutEnabled = enabled ?? collapsed;
  const [byKeyboard, setByKeyboard] = useState(false);
  const root = useFloatingRoot({
    onOpenChange: (open, event) => {
      if (open) {
        // Enter and Space click the trigger with a `detail` of 0.
        setByKeyboard(event instanceof MouseEvent && event.detail === 0);
        setFlyout(id);
      } else {
        setFlyout((current) => (current === id ? null : current));
      }
    },
  });
  const { context } = root;
  const click = useClick(context, { enabled: flyoutEnabled });
  const dismiss = useFloatingDismiss(context, { enabled: flyoutEnabled });
  const interactions = useInteractions([click, dismiss]);
  const open = context.open;

  useEffect(() => {
    if (open && (!flyoutEnabled || flyout !== id)) context.onOpenChange(false);
  }, [open, flyoutEnabled, flyout, id, context]);

  const close = useCallback(() => context.onOpenChange(false), [context]);

  const openFlyout = useCallback(
    (keyboard: boolean) => {
      setByKeyboard(keyboard);
      setFlyout(id);
      context.onOpenChange(true);
    },
    [context, id, setFlyout],
  );

  const onTriggerKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key !== 'ArrowDown' || !open) return;

    const first =
      context.elements.floating?.querySelector<HTMLElement>(
        SIDEBAR_FOCUSABLE_SELECTOR,
      );

    if (!first) return;

    event.preventDefault();
    first.focus();
  };

  const host = useMemo(() => ({ ...root, ...interactions }), [root, interactions]);

  return { host, open, close, openFlyout, byKeyboard, onTriggerKeyDown };
}
