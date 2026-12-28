import type { SectionPadding } from './types';

export const sectionRootClasses = 'relative isolate';

/** Inline gutter stays on every step, including `none`, so sections share one content edge. */
export const sectionContentClasses = 'relative z-10 mx-auto px-4 md:px-6';

export const sectionBackgroundClasses =
  'pointer-events-none absolute inset-0 z-0';

export const paddingClasses: Record<SectionPadding, string> = {
  none: '',
  xs: 'py-4 md:py-6',
  sm: 'py-8 md:py-10',
  md: 'py-12 md:py-16',
  lg: 'py-12 md:py-16 lg:py-20',
};
