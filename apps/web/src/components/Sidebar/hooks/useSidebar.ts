import { useCallback, useMemo, useState } from 'react';

import type { SidebarProps } from '@components/Sidebar/types';
import type { SidebarContextValue } from '../parts/context';

interface UseSidebarOptions
  extends Pick<SidebarProps, 'collapsed' | 'onCollapsedChange'> {
  id: string;
  label: string;
  defaultCollapsed: boolean;
}

/**
 * Collapsed state for one sidebar, controlled when `collapsed` is passed. It also tracks which
 * section's flyout is open, so opening one lets the previous one close.
 */
export function useSidebar({
  id,
  label,
  collapsed: collapsedProp,
  defaultCollapsed,
  onCollapsedChange,
}: UseSidebarOptions): SidebarContextValue {
  const [innerCollapsed, setInnerCollapsed] = useState(defaultCollapsed);
  const [flyout, setFlyout] = useState<string | null>(null);
  const controlled = collapsedProp !== undefined;
  const collapsed = controlled ? collapsedProp : innerCollapsed;

  const setCollapsed = useCallback(
    (next: boolean) => {
      if (!controlled) setInnerCollapsed(next);
      onCollapsedChange?.(next);
    },
    [controlled, onCollapsedChange],
  );

  return useMemo(
    () => ({ id, label, collapsed, setCollapsed, flyout, setFlyout }),
    [id, label, collapsed, setCollapsed, flyout],
  );
}
