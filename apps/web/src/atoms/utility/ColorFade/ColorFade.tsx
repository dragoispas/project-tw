import { cn } from 'cn';

import { Box } from '@atoms/structure/Box';
import { colorFadeBackground, colorFadeBaseClasses } from './styles';
import type { ColorFadeProps } from './types';

/** Decorative gradient overlay. Height comes from the caller. */
export const ColorFade = ({
  from = 'transparent',
  to = 'var(--background)',
  direction = 'to-bottom',
  className,
  style,
  ...rest
}: ColorFadeProps) => {
  return (
    <Box
      {...rest}
      className={cn(colorFadeBaseClasses, className)}
      style={{
        ...style,
        background: colorFadeBackground(direction, from, to),
      }}
      aria-hidden='true'
      inert
    />
  );
};

ColorFade.displayName = 'ColorFade';
