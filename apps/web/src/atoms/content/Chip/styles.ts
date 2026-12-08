import type { ChipColor, ChipSize, ChipVariant } from './types';

const base =
  'inline-flex items-center align-middle gap-1 rounded-md font-medium whitespace-nowrap transition-[color,background-color,border-color,box-shadow] ease-in duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2';

export function chipCursorClass(href?: unknown) {
  return href ? 'cursor-pointer' : 'cursor-default';
}

const sizes: Record<ChipSize, string> = {
  sm: 'text-xs px-2 py-0.5',
  md: 'text-sm px-2.5 py-1',
};

const structure: Record<ChipVariant, string> = {
  filled: '',
  outline: 'border bg-transparent',
  text: 'bg-transparent',
};

const fills: Record<ChipVariant, Record<ChipColor, string>> = {
  filled: {
    primary: 'bg-primary text-primary-foreground hover:bg-primary/90',
    secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
    tertiary: 'bg-muted text-muted-foreground hover:bg-muted/80',
    glass: 'glass hover:bg-(--glass-bg-hover)',
    custom: '',
  },
  outline: {
    primary: 'border-primary text-primary hover:bg-primary/10',
    secondary: 'border-border text-foreground hover:bg-secondary/20',
    tertiary: 'border-border text-muted-foreground hover:bg-muted/40',
    glass:
      'glass [--glass-fill:transparent] [--glass-shadow:none] hover:bg-(--glass-veil)',
    custom: '',
  },
  text: {
    primary: 'text-primary hover:bg-primary/10',
    secondary: 'text-foreground hover:bg-secondary/20',
    tertiary: 'text-muted-foreground hover:bg-muted/40',
    glass:
      'glass [--glass-fill:transparent] [--glass-border-width:0] [--glass-shadow:none] hover:bg-(--glass-veil)',
    custom: '',
  },
};

export function chipClasses(
  variant: ChipVariant,
  color: ChipColor,
  size: ChipSize,
): string {
  const shape = color === 'glass' ? '' : structure[variant];

  return `${shape} ${fills[variant][color]} ${sizes[size]}`.trim();
}

export const chipAddonClasses = 'shrink-0';

export { base as chipBaseClasses };
