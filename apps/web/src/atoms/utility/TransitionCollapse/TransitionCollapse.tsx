import { cn } from 'cn';

import { Box } from '@atoms/structure/Box';
import type { TransitionCollapseProps } from './types';

export const TransitionCollapse = ({
  collapsed,
  duration = 300,
  className,
  children,
  style,
  ...rest
}: TransitionCollapseProps) => {
  const state = collapsed ? 'collapsed' : 'expanded';

  return (
    <Box
      {...rest}
      className={cn(
        'grid grid-rows-[1fr] overflow-hidden transition-[grid-template-rows] ease-in-out data-[state=collapsed]:grid-rows-[0fr] motion-reduce:transition-none',
        className,
      )}
      data-state={state}
      aria-hidden={collapsed}
      inert={collapsed}
      style={{
        ...style,
        transitionDuration: `${duration}ms`,
      }}
    >
      <Box className='min-h-0 overflow-hidden'>{children}</Box>
    </Box>
  );
};

TransitionCollapse.displayName = 'TransitionCollapse';
