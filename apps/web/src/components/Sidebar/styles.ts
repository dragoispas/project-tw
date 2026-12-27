import { cn } from 'cn';

// `--sidebar-label-opacity` fades row labels on the rail. The flyout is portaled out of the
// sidebar, so it sets the token back to 1 itself and its rows keep their labels.
export const sidebarClasses =
  'group/sidebar surface-pine relative flex h-full shrink-0 flex-col overflow-visible frame-simple frame-w-4 frame-right bg-pine text-pine-foreground [--sidebar-width:calc(16rem_+_var(--frame-simple-size))] [--sidebar-collapsed-width:calc(4rem_+_var(--frame-simple-size))] [--sidebar-label-opacity:1] data-[state=collapsed]:[--sidebar-label-opacity:0] w-(--sidebar-width) data-[state=collapsed]:w-(--sidebar-collapsed-width) transition-[width] duration-300 ease-in-out motion-reduce:transition-none';

// Texture paints on a z-index -1 overlay, which would cover an inset shadow on the host.
// The ::after layer sits above that overlay and below the region's content.
const sidebarInsetOverlayClasses =
  'relative isolate after:pointer-events-none after:absolute after:inset-0 after:z-[-1] after:content-[""]';
const sidebarInsetShadowSubtleClasses =
  'after:shadow-[inset_0_1px_2px_color-mix(in_oklab,var(--shadow)_10%,transparent),inset_0_0_8px_color-mix(in_oklab,var(--shadow)_8%,transparent)]';
const sidebarInsetShadowContentClasses =
  'shadow-[inset_0_2px_6px_color-mix(in_oklab,var(--shadow)_16%,transparent),inset_0_-2px_6px_color-mix(in_oklab,var(--shadow)_12%,transparent),inset_0_0_18px_color-mix(in_oklab,var(--shadow)_14%,transparent)]';

export const sidebarHeaderClasses =
  `${sidebarInsetOverlayClasses} ${sidebarInsetShadowSubtleClasses} min-h-16 shrink-0 border-b border-sidebar-border p-2`;
export const sidebarFooterClasses =
  `${sidebarInsetOverlayClasses} ${sidebarInsetShadowSubtleClasses} shrink-0 border-t border-sidebar-border p-2`;

// The gutter stays reserved while expanded, so rows do not shift when the scrollbar appears.
// The rail drops it: any scrollbar would narrow the icon track and push the icons off-center.
export const sidebarContentClasses =
  `${sidebarInsetShadowContentClasses} min-h-0 flex-1 overflow-x-hidden overflow-y-auto p-2 [scrollbar-gutter:stable] group-data-[state=collapsed]/sidebar:[scrollbar-gutter:auto] group-data-[state=collapsed]/sidebar:[scrollbar-width:none] group-data-[state=collapsed]/sidebar:[&::-webkit-scrollbar]:hidden`;

// Rows are Buttons. Horizontal padding plus the 20px icon box fill the rail's icon track, so the
// icons stay put while the width animates.
export const sidebarRowClasses =
  'w-full justify-start gap-3 overflow-hidden px-3.5 text-left font-medium text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-sidebar-ring focus-visible:ring-offset-0 aria-[current=page]:bg-sidebar-accent aria-[current=page]:text-sidebar-primary';

export const sidebarSectionClasses = 'group/section flex flex-col';
// A section holding the current page reads as current. The `has` selector covers an open inline
// panel. `data-active` covers the rail, where the panel's items are not mounted.
export const sidebarSectionTriggerClasses =
  'py-2.5 data-[active]:text-sidebar-primary group-has-[[aria-current=page]]/section:text-sidebar-primary';
export const sidebarItemClasses = 'py-2';

export const sidebarIconBoxClasses = 'size-5 justify-center';
export const sidebarSectionIconClasses = '[&>svg]:size-5';
export const sidebarItemIconClasses = '[&>svg]:size-4';

export const sidebarLabelClasses =
  'min-w-0 flex-1 truncate opacity-(--sidebar-label-opacity) transition-opacity duration-200 motion-reduce:transition-none';

// Trailing marks fade with the label. The flyout resets the opacity token, so they stay visible there.
export const sidebarItemSuffixClasses =
  'text-muted-foreground opacity-(--sidebar-label-opacity) transition-opacity duration-200 motion-reduce:transition-none';

export const sidebarChevronClasses =
  'size-4 opacity-(--sidebar-label-opacity) transition-[rotate,opacity] duration-200 group-data-[open]/section:rotate-180 motion-reduce:transition-none';

// The inline panel eases open and shut on a grid track. `min-h-0` lets the track reach 0fr.
export const sidebarCollapseInnerClasses = 'min-h-0 overflow-hidden';

export function sidebarCollapseClasses(open: boolean): string {
  return cn(
    'grid transition-[grid-template-rows] duration-200 ease-in-out motion-reduce:transition-none',
    open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
  );
}

export const sidebarPanelClasses =
  'mt-1 ml-6 flex flex-col gap-0.5 border-l border-sidebar-border pl-2';

// Added to the shared floating surface. A tall list scrolls inside the viewport, and its rows must
// not shrink, or they get squashed instead of scrolling.
export const sidebarFlyoutClasses =
  'surface-pine bg-pine text-pine-foreground flex min-w-52 max-h-[min(24rem,var(--floating-available-height))] flex-col gap-0.5 overflow-y-auto p-1 [--sidebar-label-opacity:1] *:shrink-0';

// `ml-1` centers the toggle's glyph on the same line as the rail's row icons.
export const sidebarToggleClasses =
  'ml-1 text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-sidebar-ring focus-visible:ring-offset-0';

export const sidebarToggleIconBoxClasses = 'grid place-items-center';
// Both glyphs share one grid cell and crossfade on the root's state.
const toggleGlyph =
  'col-start-1 row-start-1 grid size-5 place-items-center [&>svg]:size-5 transition-opacity duration-200 ease-in-out motion-reduce:transition-none';
export const sidebarToggleCollapseGlyphClasses = `${toggleGlyph} group-data-[state=collapsed]/sidebar:opacity-0`;
export const sidebarToggleExpandGlyphClasses = `${toggleGlyph} opacity-0 group-data-[state=collapsed]/sidebar:opacity-100`;
