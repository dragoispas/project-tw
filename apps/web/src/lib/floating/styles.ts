/** Must match the `duration-150` on the surface, so the panel unmounts after its exit transition. */
export const floatingTransitionMs = 150;

/** Floating UI writes `position`, `top`, `left`, and `transform` on it. */
export const floatingPositionerClasses = 'z-50';

/** Fades and scales from the trigger side. `data-status` comes from Floating UI's transition status. */
export const floatingSurfaceClasses =
  'surface-paper relative rounded-lg border border-border bg-paper text-paper-foreground shadow-md outline-none opacity-0 scale-95 transition-[opacity,scale] duration-150 ease-out data-[status=open]:opacity-100 data-[status=open]:scale-100 data-[side=top]:origin-bottom data-[side=right]:origin-left data-[side=bottom]:origin-top data-[side=left]:origin-right motion-reduce:transition-none';

/**
 * Floating UI's arrow draws its border path first and its fill path second. Classes colour them,
 * because SVG presentation attributes do not resolve `var()` everywhere.
 */
export const floatingArrowClasses =
  'fill-paper [&>path:first-of-type]:stroke-border [&>path:last-of-type]:stroke-paper';
