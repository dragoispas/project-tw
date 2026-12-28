import type { HeadlineAlignment } from './types';

export const headlineContainerClasses = 'mb-8 md:mx-auto md:mb-12';

export const headlineAlignClasses: Record<HeadlineAlignment, string> = {
  start: 'text-start',
  center: 'text-center',
  end: 'text-end',
};

export const headlineTaglineClasses =
  'text-sm font-semibold uppercase italic tracking-wide text-primary';

export const headlineTitleClasses =
  'font-heading text-3xl font-bold leading-tight tracking-tighter text-foreground';

export const headlineSubtitleClasses = 'mt-4 text-xl text-muted-foreground';
