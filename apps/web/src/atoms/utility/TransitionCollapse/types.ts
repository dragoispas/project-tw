import type { ComponentProps } from 'react';

type TransitionCollapseOwn = {
  collapsed: boolean;
  duration?: number;
};

export type TransitionCollapseProps = TransitionCollapseOwn &
  Omit<ComponentProps<'div'>, keyof TransitionCollapseOwn>;
