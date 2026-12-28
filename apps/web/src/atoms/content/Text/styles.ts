import type { TextAlign, TextColor } from '@atoms/content/tokens';
import { textAlignClasses, textColorClasses } from '@atoms/content/tokens';
import type { TextVariant } from './types';

const base = '';

const variantClasses: Record<TextVariant, string> = {
  display:
    'font-heading text-4xl font-bold leading-tight tracking-tighter md:text-5xl',
  h1: 'font-heading text-3xl font-bold leading-tight tracking-tighter md:text-4xl',
  h2: 'font-heading text-2xl font-bold leading-tight tracking-tighter md:text-3xl',
  h3: 'font-heading text-xl font-semibold leading-tight tracking-tight md:text-2xl',
  h4: 'font-heading text-lg font-semibold leading-snug',
  h5: 'font-heading text-base font-semibold leading-snug',
  h6: 'font-heading text-sm font-semibold leading-snug',
  body: 'text-base leading-relaxed',
  bodySm: 'text-sm leading-relaxed',
  caption: 'text-xs leading-normal',
  label: 'text-sm font-medium leading-none',
  overline: 'text-xs font-semibold uppercase tracking-wide',
};

export function textClasses(
  variant: TextVariant = 'body',
  color: TextColor = 'default',
  align?: TextAlign,
): string {
  return [
    variantClasses[variant],
    textColorClasses[color],
    align ? textAlignClasses[align] : '',
  ]
    .filter(Boolean)
    .join(' ');
}

export { base as textBaseClasses };
