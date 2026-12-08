import type { SpacingScale } from '@atoms/structure/tokens';
import { spacingPaddingClasses } from '@atoms/structure/tokens';
import type { BoxRounded, BoxSurface } from './types';

/** The only class Box always applies. Padding, radius, and surface are added only when those props are set. */
export const boxBaseClasses = 'box-border';

const roundedClasses: Record<BoxRounded, string> = {
  none: 'rounded-none',
  sm: 'rounded-sm',
  md: 'rounded-md',
  lg: 'rounded-lg',
  full: 'rounded-full',
};

const surfaceClasses: Record<BoxSurface, string> = {
  transparent: 'bg-transparent',
  background: 'bg-background text-foreground',
  muted: 'bg-muted text-foreground',
  card: 'bg-card text-foreground',
  custom: '',
};

/** Classes for the props that were actually passed. An omitted prop adds nothing. */
export function boxClasses(
  padding?: SpacingScale,
  rounded?: BoxRounded,
  surface?: BoxSurface,
): string {
  return [
    padding && spacingPaddingClasses[padding],
    rounded && roundedClasses[rounded],
    surface && surfaceClasses[surface],
  ]
    .filter(Boolean)
    .join(' ');
}
