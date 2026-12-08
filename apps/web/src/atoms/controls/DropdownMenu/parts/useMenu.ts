import {
  safePolygon,
  useClick,
  useFloatingNodeId,
  useFloatingParentNodeId,
  useFloatingTree,
  useHover,
  useInteractions,
  useListNavigation,
  useRole,
  useTypeahead,
} from '@floating-ui/react';
import { useContext, useEffect, useMemo, useRef, useState } from 'react';

import { useFloatingDismiss, useFloatingRoot } from '@lib/floating';
import { MenuContext, type MenuContextValue } from './context';

export interface UseMenuOptions {
  defaultOpen?: boolean;
  /** Falls back to the parent menu's. */
  closeOnSelect?: boolean;
  /** Falls back to the parent menu's. */
  loop?: boolean;
  /** Hover delays. Only a submenu opens on hover. */
  openDelay?: number;
  closeDelay?: number;
  onOpenChange?: (open: boolean) => void;
}

interface MenuOpenEvent {
  nodeId: string | undefined;
  parentId: string | null;
}

/**
 * One menu level in a `FloatingTree`. The root opens on press. A submenu opens on hover, and the
 * pointer can cross to it without closing it. Selecting an item closes the whole tree, and opening
 * a submenu closes its open siblings.
 */
export function useMenu({
  defaultOpen,
  closeOnSelect,
  loop,
  openDelay,
  closeDelay,
  onOpenChange,
}: UseMenuOptions): MenuContextValue {
  const parent = useContext(MenuContext);
  const tree = useFloatingTree();
  const nodeId = useFloatingNodeId();
  const parentId = useFloatingParentNodeId();
  const nested = parentId != null;
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const elementsRef = useRef<Array<HTMLElement | null>>([]);
  const labelsRef = useRef<Array<string | null>>([]);
  const resolvedCloseOnSelect = closeOnSelect ?? parent?.closeOnSelect ?? true;
  const resolvedLoop = loop ?? parent?.loop ?? true;

  const root = useFloatingRoot({ defaultOpen, onOpenChange });
  const { context } = root;
  const hover = useHover(context, {
    enabled: nested,
    delay: { open: openDelay, close: closeDelay },
    handleClose: safePolygon({ blockPointerEvents: true }),
  });
  const click = useClick(context, {
    event: 'mousedown',
    toggle: !nested,
    ignoreMouse: nested,
  });
  const role = useRole(context, { role: 'menu' });
  const dismiss = useFloatingDismiss(context);
  const listNavigation = useListNavigation(context, {
    listRef: elementsRef,
    activeIndex,
    nested,
    loop: resolvedLoop,
    onNavigate: setActiveIndex,
  });
  const typeahead = useTypeahead(context, {
    listRef: labelsRef,
    activeIndex,
    onMatch: context.open ? setActiveIndex : undefined,
  });
  const interactions = useInteractions([
    hover,
    click,
    role,
    dismiss,
    listNavigation,
    typeahead,
  ]);

  useEffect(() => {
    if (!tree) return;

    const close = () => context.onOpenChange(false);
    const closeSibling = (event: MenuOpenEvent) => {
      if (event.nodeId !== nodeId && event.parentId === parentId) close();
    };

    tree.events.on('select', close);
    tree.events.on('menuopen', closeSibling);

    return () => {
      tree.events.off('select', close);
      tree.events.off('menuopen', closeSibling);
    };
  }, [tree, nodeId, parentId, context]);

  useEffect(() => {
    if (context.open) {
      tree?.events.emit('menuopen', { nodeId, parentId } satisfies MenuOpenEvent);
    }
  }, [tree, context.open, nodeId, parentId]);

  return useMemo(
    () => ({
      ...root,
      ...interactions,
      nodeId,
      nested,
      activeIndex,
      elementsRef,
      labelsRef,
      closeOnSelect: resolvedCloseOnSelect,
      loop: resolvedLoop,
    }),
    [
      root,
      interactions,
      nodeId,
      nested,
      activeIndex,
      resolvedCloseOnSelect,
      resolvedLoop,
    ],
  );
}
