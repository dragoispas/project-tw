import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type TransitionEvent,
} from 'react';

import {
  SIDEBAR_PARK_FALLBACK_BUFFER_MS,
  SIDEBAR_RAIL_COLLAPSE_MS,
  SIDEBAR_SECTION_COLLAPSE_MS,
} from '@components/Sidebar/constants';

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

interface UseSectionRailOptions {
  collapsed: boolean;
  open: boolean;
  enabled: boolean;
}

/**
 * Hands a section panel from the inline list to the rail flyout. The inline track eases shut
 * before the flyout mounts, so the rows below slide up instead of jumping. Expanding holds the
 * track shut for two frames, then eases an open panel back out.
 */
export function useSectionRail({
  collapsed,
  open,
  enabled,
}: UseSectionRailOptions) {
  const collapseRef = useRef<HTMLDivElement | null>(null);
  const [parked, setParked] = useState(collapsed);
  const [holdShut, setHoldShut] = useState(false);
  const [closing, setClosing] = useState(false);
  const [railExpanding, setRailExpanding] = useState(false);
  const [seenCollapsed, setSeenCollapsed] = useState(collapsed);

  if (collapsed !== seenCollapsed) {
    setSeenCollapsed(collapsed);

    if (!enabled) {
      setParked(collapsed);
      setHoldShut(false);
      setClosing(false);
      setRailExpanding(false);
    } else if (collapsed) {
      setClosing(true);
      setHoldShut(false);
      setRailExpanding(false);
    } else {
      setParked(false);
      setClosing(false);
      setHoldShut(open);
      setRailExpanding(open);
    }
  }

  const park = useCallback(() => {
    setClosing(false);
    setParked(true);
  }, []);

  useLayoutEffect(() => {
    if (!enabled || !collapsed || parked || !closing) return;

    const height = collapseRef.current?.getBoundingClientRect().height ?? 0;

    if (!open || prefersReducedMotion() || height < 1) park();
  }, [enabled, collapsed, parked, closing, open, park]);

  useEffect(() => {
    if (!closing || parked) return;

    const timeout = window.setTimeout(
      park,
      SIDEBAR_RAIL_COLLAPSE_MS + SIDEBAR_PARK_FALLBACK_BUFFER_MS,
    );

    return () => window.clearTimeout(timeout);
  }, [closing, parked, park]);

  useLayoutEffect(() => {
    if (!holdShut) return;

    collapseRef.current?.getBoundingClientRect();

    let inner = 0;
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => setHoldShut(false));
    });

    return () => {
      cancelAnimationFrame(outer);
      cancelAnimationFrame(inner);
    };
  }, [holdShut]);

  const onTransitionEnd = (event: TransitionEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget) return;
    if (event.propertyName !== 'grid-template-rows') return;

    if (closing) park();
    if (railExpanding) setRailExpanding(false);
  };

  const parkedOnRail = enabled ? collapsed && parked : collapsed;

  return {
    collapseRef,
    parked: parkedOnRail,
    showingInline: enabled && !parkedOnRail,
    trackCollapsed: collapsed || holdShut || !open,
    duration:
      collapsed || holdShut || railExpanding
        ? SIDEBAR_RAIL_COLLAPSE_MS
        : SIDEBAR_SECTION_COLLAPSE_MS,
    park,
    onTransitionEnd,
  };
}
