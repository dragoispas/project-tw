import type { TextFieldVariant } from './types';

import './styles.scss';

// Native per-type affordances (number spinners, search clear, Edge password reveal) are
// stripped so every type renders as the same plain box. The date/time picker icon is kept
// because it is the only way to open the picker. `color-scheme` on `.textfield` (see
// styles.scss) already paints it for dark, so it is not inverted here.
const nativeResets =
  '[&[type=number]]:[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-inner-spin-button]:m-0 [&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none [&::-ms-reveal]:hidden [&::-ms-clear]:hidden';

// transition-[...] instead of Tailwind's blanket `transition` utility: the default
// transition-property list includes filter/backdrop-filter, which breaks backdrop-filter
// rendering in Chromium for any glass surface the field is placed on.
const base = `textfield w-full text-sm text-foreground placeholder:text-muted-foreground transition-[color,background-color,border-color,box-shadow] ease-in duration-200 focus-visible:outline-none disabled:opacity-50 disabled:cursor-not-allowed ${nativeResets}`;

const variants: Record<TextFieldVariant, string> = {
  filled:
    'rounded-lg border border-transparent bg-muted px-3 py-2 hover:bg-muted/80 focus-visible:ring-2 focus-visible:ring-ring/40',
  outline:
    'rounded-lg border border-input bg-transparent px-3 py-2 shadow-xs focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40',
  text: 'rounded-none border-0 border-b border-input bg-transparent px-1 py-2 focus-visible:border-primary',
};

// per-variant, since `text` only tints its bottom border and carries no focus ring
const errors: Record<TextFieldVariant, string> = {
  filled:
    'text-destructive border-destructive focus-visible:ring-destructive/40',
  outline:
    'text-destructive border-destructive focus-visible:border-destructive focus-visible:ring-destructive/40',
  text: 'text-destructive border-destructive focus-visible:border-destructive',
};

export function textFieldClasses(
  variant: TextFieldVariant,
  error: boolean,
): string {
  return `${variants[variant]} ${error ? errors[variant] : ''}`.trim();
}

export const textFieldRootClasses = 'flex flex-col gap-1.5';
export const labelClasses = 'text-sm font-medium text-foreground';
export const helperTextClasses = 'text-xs text-muted-foreground';
export const errorMessageClasses =
  'min-h-[1lh] text-xs font-medium text-destructive';

export { base as textFieldBaseClasses };
