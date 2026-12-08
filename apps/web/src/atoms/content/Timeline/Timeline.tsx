import { Stack } from '@atoms/structure/Stack';
import { TimelineItem } from './parts';
import type { TimelineProps } from './types';

const TimelineRoot = ({ className, ...rest }: TimelineProps) => (
  <Stack className={className} {...rest} />
);

export const Timeline = Object.assign(TimelineRoot, {
  Item: TimelineItem,
});
