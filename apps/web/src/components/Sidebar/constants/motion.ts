/** Matches the sidebar width tween, and Astro's TransitionCollapse default. */
export const SIDEBAR_RAIL_COLLAPSE_MS = 300;

/** User open/close of a section while the sidebar stays expanded. */
export const SIDEBAR_SECTION_COLLAPSE_MS = 200;

/** Extra wait so a missed `transitionend` still parks after the track has finished. */
export const SIDEBAR_PARK_FALLBACK_BUFFER_MS = 100;
