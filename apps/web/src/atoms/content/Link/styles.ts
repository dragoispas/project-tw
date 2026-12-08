import type { TextColor } from '@atoms/content/tokens';
import { textColorClasses } from '@atoms/content/tokens';
import type { LinkUnderline } from './types';

const base =
  'inline transition-[color,text-decoration-color] ease-in duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-sm';

const hoverColorClasses: Record<TextColor, string> = {
  default: 'hover:text-primary',
  muted: 'hover:text-foreground',
  primary: 'hover:text-primary/80',
  secondary: 'hover:text-foreground',
  accent: 'hover:text-primary/80',
  custom: '',
};

const underlineClasses: Record<LinkUnderline, string> = {
  always: 'underline underline-offset-4',
  hover: 'no-underline hover:underline hover:underline-offset-4',
  none: 'no-underline',
};

export function linkClasses(
  color: TextColor = 'primary',
  underline: LinkUnderline = 'hover',
): string {
  return `${textColorClasses[color]} ${hoverColorClasses[color]} ${underlineClasses[underline]}`.trim();
}

export { base as linkBaseClasses };
