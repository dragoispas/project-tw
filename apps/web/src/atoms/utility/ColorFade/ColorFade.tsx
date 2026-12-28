import { cn } from 'cn';

import { Box } from '@atoms/structure/Box';
import type { ColorFadeDirection, ColorFadeProps } from './types';

const directions: Record<ColorFadeDirection, string> = {
  'to-bottom': 'to bottom',
  'to-top': 'to top',
  'to-left': 'to left',
  'to-right': 'to right',
};

/** Runtime colors cannot be Tailwind classes, so the fade is an inline background. */
function colorFadeBackground(
  direction: ColorFadeDirection,
  from: string,
  to: string,
): string {
  return `linear-gradient(${directions[direction]}, ${from} 0%, ${to} 100%)`;
}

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
      className={cn('pointer-events-none w-full', className)}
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
