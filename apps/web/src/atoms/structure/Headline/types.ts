import type { ComponentProps } from 'react';

export type HeadlineLevel = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
export type HeadlineAlignment = 'start' | 'center' | 'end';

type HeadlineOwn = {
  align?: HeadlineAlignment;
};

export type HeadlineProps = HeadlineOwn &
  Omit<ComponentProps<'div'>, keyof HeadlineOwn>;

export type HeadlineTitleProps = {
  level?: HeadlineLevel;
} & ComponentProps<'h2'>;
