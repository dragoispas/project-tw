import { cn } from 'cn';

import { Box } from '@atoms/structure/Box';
import { ribbonClasses, ribbonCornerClasses } from './styles';
import type { RibbonProps } from './types';

export const Ribbon = ({
  text,
  color = 'primary',
  position = 'top-right',
  className,
  ...rest
}: RibbonProps) => (
  <Box className={ribbonCornerClasses(position)} aria-hidden='true'>
    <span className={cn(ribbonClasses(position, color), className)} {...rest}>
      {text}
    </span>
  </Box>
);
