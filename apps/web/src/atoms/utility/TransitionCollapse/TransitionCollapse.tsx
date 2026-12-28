import { cn } from 'cn';

import { Box } from '@atoms/structure/Box';
import {
  transitionCollapseClasses,
  transitionCollapseContentClasses,
} from './styles';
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
      className={cn(transitionCollapseClasses, className)}
      data-state={state}
      aria-hidden={collapsed}
      inert={collapsed}
      style={{
        ...style,
        transitionDuration: `${duration}ms`,
      }}
    >
      <Box className={transitionCollapseContentClasses}>{children}</Box>
    </Box>
  );
};

TransitionCollapse.displayName = 'TransitionCollapse';
