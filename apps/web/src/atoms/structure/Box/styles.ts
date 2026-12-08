import type { SpacingScale } from '@atoms/structure/tokens';
import { spacingPaddingClasses } from '@atoms/structure/tokens';
import type { BoxRounded, BoxSurface } from './types';

const base = '';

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

export function boxClasses(
  padding: SpacingScale = 'none',
  rounded: BoxRounded = 'none',
  surface: BoxSurface = 'transparent',
): string {
  return `${spacingPaddingClasses[padding]} ${roundedClasses[rounded]} ${surfaceClasses[surface]}`.trim();
}

export { base as boxBaseClasses };
