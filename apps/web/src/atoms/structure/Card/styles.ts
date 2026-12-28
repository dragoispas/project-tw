import type { CardVariant } from './types';

const base = [
  'relative isolate rounded-lg overflow-clip',
  'transition-[color,background-color,border-color,box-shadow] ease-in duration-200',
  'has-[[data-slot=card-link]:focus-visible]:outline-solid',
  'has-[[data-slot=card-link]:focus-visible]:outline-2',
  'has-[[data-slot=card-link]:focus-visible]:outline-offset-2',
  'has-[[data-slot=card-link]:focus-visible]:outline-ring',
  // The stretch overlay sits on the heading link. Lift real controls above it, not their wrappers.
  'has-[[data-slot=card-link]]:[&_a:not([data-slot=card-link])]:relative',
  'has-[[data-slot=card-link]]:[&_a:not([data-slot=card-link])]:z-10',
  'has-[[data-slot=card-link]]:[&_button]:relative',
  'has-[[data-slot=card-link]]:[&_button]:z-10',
  'has-[[data-slot=card-link]]:[&_input]:relative',
  'has-[[data-slot=card-link]]:[&_input]:z-10',
  'has-[[data-slot=card-link]]:[&_select]:relative',
  'has-[[data-slot=card-link]]:[&_select]:z-10',
  'has-[[data-slot=card-link]]:[&_textarea]:relative',
  'has-[[data-slot=card-link]]:[&_textarea]:z-10',
].join(' ');

const fills: Record<CardVariant, string> = {
  standard: 'surface-paper bg-paper text-paper-foreground border border-border shadow-sm',
  custom: '',
};

/**
 * Heading link. It is not positioned, so the pseudo-element covers the card.
 * One per card, inside the title. Another link with this treatment would cover the card too.
 */
export const cardLinkClasses = [
  'text-inherit no-underline outline-none',
  'after:absolute after:inset-0 after:z-0',
  "after:content-['']",
].join(' ');

export function cardClasses(variant: CardVariant): string {
  return fills[variant];
}

export const cardSlotClasses = 'px-6 py-4';
export const cardMediaClasses =
  'w-full overflow-hidden [&>img]:w-full [&>img]:h-full [&>img]:object-cover [&>video]:w-full';

export { base as cardBaseClasses };
