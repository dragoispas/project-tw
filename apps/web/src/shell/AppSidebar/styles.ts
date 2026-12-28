// The collapse control stays on the bottom edge of the rail. Log out sits beside
// it while the sidebar is wide. On collapse it moves up first, then across, so
// the two never trade places and Log out does not snap into the toggle's spot
// at the end of the width tween.
//
// Each axis is its own wrapper: Tailwind's delay utility applies to every
// property, and these two axes have to swap which one waits.
export const sidebarFooterActionsClasses =
  'ml-1 w-10 pt-0 transition-[padding-top] duration-150 ease-in-out delay-150 motion-reduce:transition-none group-data-[state=collapsed]/sidebar:pt-11 group-data-[state=collapsed]/sidebar:delay-0';

export const sidebarFooterActionsSlotClasses = 'relative size-10';

// The Y wrapper sits on the toggle's box and only carries the vertical travel.
// Pointer events pass through it so the toggle stays clickable; Log out turns them back on.
// Collapse lifts Log out immediately. Expand waits until it has slid back across.
export const sidebarFooterLogoutYClasses =
  'pointer-events-none absolute top-0 left-0 size-10 translate-y-0 transition-transform duration-150 ease-in-out delay-150 motion-reduce:transition-none group-data-[state=collapsed]/sidebar:-translate-y-11 group-data-[state=collapsed]/sidebar:delay-0';

// Expand slides Log out across immediately. Collapse waits until it has lifted.
export const sidebarFooterLogoutXClasses =
  'pointer-events-none size-10 translate-x-10 transition-transform duration-150 ease-in-out delay-0 motion-reduce:transition-none group-data-[state=collapsed]/sidebar:translate-x-0 group-data-[state=collapsed]/sidebar:delay-150';

export const sidebarFooterLogoutButtonClasses =
  'pointer-events-auto text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-sidebar-ring focus-visible:ring-offset-0';

export const sidebarHeaderTitleClasses =
  'min-w-0 truncate whitespace-nowrap text-2xl font-bold opacity-(--sidebar-label-opacity) transition-opacity duration-200 ease-in-out motion-reduce:transition-none';
