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
