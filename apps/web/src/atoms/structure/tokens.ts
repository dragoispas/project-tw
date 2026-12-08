/** Shared spacing scale for Stack, Grid, Box, Spacer. */
export type SpacingScale = 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export type AlignItems = 'start' | 'center' | 'end' | 'stretch' | 'baseline';

export type JustifyContent =
  | 'start'
  | 'center'
  | 'end'
  | 'between'
  | 'around'
  | 'evenly';

/** Gap utilities keyed by SpacingScale. */
export const spacingGapClasses: Record<SpacingScale, string> = {
  none: 'gap-0',
  xs: 'gap-1',
  sm: 'gap-2',
  md: 'gap-4',
  lg: 'gap-6',
  xl: 'gap-8',
};

/** Padding utilities keyed by SpacingScale (Box). */
export const spacingPaddingClasses: Record<SpacingScale, string> = {
  none: 'p-0',
  xs: 'p-1',
  sm: 'p-2',
  md: 'p-4',
  lg: 'p-6',
  xl: 'p-8',
};

/** Width utilities for Spacer (axis x / both). */
export const spacingWidthClasses: Record<SpacingScale, string> = {
  none: 'w-0',
  xs: 'w-1',
  sm: 'w-2',
  md: 'w-4',
  lg: 'w-6',
  xl: 'w-8',
};

/** Height utilities for Spacer (axis y / both). */
export const spacingHeightClasses: Record<SpacingScale, string> = {
  none: 'h-0',
  xs: 'h-1',
  sm: 'h-2',
  md: 'h-4',
  lg: 'h-6',
  xl: 'h-8',
};

export const alignItemsClasses: Record<AlignItems, string> = {
  start: 'items-start',
  center: 'items-center',
  end: 'items-end',
  stretch: 'items-stretch',
  baseline: 'items-baseline',
};

export const justifyContentClasses: Record<JustifyContent, string> = {
  start: 'justify-start',
  center: 'justify-center',
  end: 'justify-end',
  between: 'justify-between',
  around: 'justify-around',
  evenly: 'justify-evenly',
};
