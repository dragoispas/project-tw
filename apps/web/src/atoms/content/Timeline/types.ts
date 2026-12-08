import type { HTMLAttributes } from 'react';

export type TimelineProps = HTMLAttributes<HTMLDivElement>;

export interface TimelineItemProps extends HTMLAttributes<HTMLDivElement> {
  lineClass?: string;
}
