import type {
  ButtonColor,
  ButtonSize,
  ButtonVariant,
  IconButtonSize,
} from './types';

// transition-[...] instead of Tailwind's blanket `transition` utility: the default
// transition-property list includes filter/backdrop-filter (breaks backdrop-filter rendering
// in Chromium) and opacity/transform (fights entrance tweens, making them visibly lag).
// Padding lives in `buttonSizeClasses` so IconButton can share the same density token
// without inheriting text-button padding.
const base =
  'inline-flex items-center justify-center gap-1.5 rounded-lg text-sm font-semibold text-center transition-[color,background-color,border-color,box-shadow] ease-in duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none';

/** Text-button padding per density. Heights are tuned to match `iconButtonSizeClasses`. */
const sizes: Record<ButtonSize, string> = {
  sm: 'px-5 py-2.5',
  md: 'px-6 py-3.5 md:px-8',
  lg: 'px-8 py-4 md:px-10',
};

/**
 * Fixed square hit-targets for IconButton, height-matched to `sizes` above
 * (text-sm line-height 20px + vertical padding).
 */
const iconSizes: Record<IconButtonSize, string> = {
  xs: 'size-6',
  sm: 'size-10',
  md: 'size-12',
  lg: 'size-14',
};

const iconGlyphSizes: Record<IconButtonSize, string> = {
  xs: 'size-4',
  sm: 'size-5',
  md: 'size-5',
  lg: 'size-5',
};

/** About a quarter of the box, so the small squares don't inherit the large corner. */
const iconRadii: Record<IconButtonSize, string> = {
  xs: 'rounded-sm',
  sm: 'rounded-lg',
  md: 'rounded-xl',
  lg: 'rounded-2xl',
};

// shape per variant, independent of color
const structure: Record<ButtonVariant, string> = {
  filled: '',
  outline: 'border bg-transparent',
  text: 'bg-transparent',
};

// color fill per variant; 'custom' intentionally contributes nothing so `className` fully controls appearance
const fills: Record<ButtonVariant, Record<ButtonColor, string>> = {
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

export function buttonClasses(
  variant: ButtonVariant,
  color: ButtonColor,
): string {
  // `glass` already owns border and fill. Outline/text structure would fight it
  // (`bg-transparent` and `glass` both set background-color; source order wins).
  const shape = color === 'glass' ? '' : structure[variant];

  return `${shape} ${fills[variant][color]}`.trim();
}

export function buttonSizeClasses(size: ButtonSize): string {
  return sizes[size];
}

/** Square box, size-scaled radius, and zero padding so IconButton doesn't pick up text-button padding. */
export function iconButtonSizeClasses(size: IconButtonSize): string {
  return `${iconSizes[size]} ${iconRadii[size]} shrink-0 p-0`;
}

/** Glyph size matched to the IconButton box. `xs` uses a 16px icon inside the 24px target. */
export function iconButtonIconClasses(size: IconButtonSize): string {
  return iconGlyphSizes[size];
}

export const buttonAddonClasses = 'inline-flex items-center shrink-0';

export { base as buttonBaseClasses };
