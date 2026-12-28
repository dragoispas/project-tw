import type { ColorFadeDirection } from './types';

export const colorFadeBaseClasses = 'pointer-events-none w-full';

const directions: Record<ColorFadeDirection, string> = {
  'to-bottom': 'to bottom',
  'to-top': 'to top',
  'to-left': 'to left',
  'to-right': 'to right',
};

/** Runtime colors cannot be Tailwind classes, so the fade is an inline background. */
export function colorFadeBackground(
  direction: ColorFadeDirection,
  from: string,
  to: string,
): string {
  return `linear-gradient(${directions[direction]}, ${from} 0%, ${to} 100%)`;
}
