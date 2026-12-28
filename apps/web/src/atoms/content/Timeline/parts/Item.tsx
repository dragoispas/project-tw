import { cn } from 'cn';

import { Box } from '@atoms/structure/Box';
import { Stack } from '@atoms/structure/Stack';
import type { TimelineItemProps } from '@atoms/content/Timeline/types';

export const TimelineItem = ({
  className,
  lineClass,
  children,
  ...rest
}: TimelineItemProps) => {
  return (
    <Stack
      direction='row'
      gap='md'
      className={cn('group', className)}
      {...rest}
    >
      <Stack align='center'>
        <Box
          className={cn('w-px flex-1 bg-border group-last:hidden', lineClass)}
        />
      </Stack>
      <div className='min-w-0 pb-8 group-last:pb-0'>{children}</div>
    </Stack>
  );
};

TimelineItem.displayName = 'Timeline.Item';
