import type { DividerColor, DividerOrientation } from './types';

const base = 'm-0 shrink-0 border-0';

const orientationClasses: Record<DividerOrientation, string> = {
  horizontal: 'block h-px w-full',
  vertical: 'h-full w-px self-stretch',
};

const colorClasses: Record<DividerColor, string> = {
  border: 'bg-border',
  muted: 'bg-muted-foreground/30',
  custom: '',
};

export function dividerClasses(
  orientation: DividerOrientation = 'horizontal',
  color: DividerColor = 'border',
): string {
  return `${orientationClasses[orientation]} ${colorClasses[color]}`.trim();
}

export { base as dividerBaseClasses };

/** Crest row. The blades grow; the center mark stays a fixed size. */
export const dividerCrestClasses =
  'flex w-full items-center justify-center gap-3';

/**
 * Tapered blade, tip toward the end of the inline axis.
 * `CanvasText` keeps the clipped shape when forced colors replaces `border`.
 */
const bladeShape = [
  'min-w-0 flex-1 bg-border',
  '[clip-path:polygon(0_42%,86%_0,100%_50%,86%_100%,0_58%)]',
  'forced-colors:bg-[CanvasText]',
].join(' ');

export const dividerBladeClasses = `h-2.75 ${bladeShape}`;

export const dividerBladeShortClasses = `h-1 ${bladeShape}`;

/** Mirrors a blade so its tip points back toward the center mark. */
export const dividerBladeRightClasses = '-scale-x-100';

export const dividerStarWrapClasses =
  'relative size-7.5 flex-none drop-shadow-[0_0_12px_color-mix(in_oklab,var(--color-border)_50%,transparent)]';

const starShape = [
  'absolute inset-0 bg-border',
  '[clip-path:polygon(50%_0,60%_40%,100%_50%,60%_60%,50%_100%,40%_60%,0_50%,40%_40%)]',
  'forced-colors:bg-[CanvasText]',
].join(' ');

export const dividerStarClasses = starShape;

export const dividerStarBackClasses = 'rotate-45 scale-[0.62] opacity-85';

export const dividerLozengeClasses = [
  'size-2.75 flex-none bg-border',
  '[clip-path:polygon(50%_0,100%_50%,50%_100%,0_50%)]',
  'forced-colors:bg-[CanvasText]',
].join(' ');
