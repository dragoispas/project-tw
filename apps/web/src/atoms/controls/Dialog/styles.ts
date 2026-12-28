import { cn } from 'cn';

import {
  buttonBaseClasses,
  buttonClasses,
  iconButtonIconClasses,
  iconButtonSizeClasses,
} from '@atoms/controls/Button/styles';
import { cardBaseClasses, cardClasses } from '@atoms/structure/Card/styles';
import type { DialogPlacement, DialogSize, DialogVariant } from './types';

import './styles.scss';

/**
 * The native dialog, reset to a full-viewport box. The UA hides it while closed, so `flex`
 * waits for the `open` attribute. `::backdrop` stays clear: `[data-dialog-backdrop]` is the dim.
 */
export const dialogElementClasses =
  'fixed inset-0 m-0 size-full max-h-none max-w-none justify-center overflow-hidden border-0 bg-transparent p-4 text-foreground outline-none open:flex backdrop:bg-transparent';

export const dialogBackdropClasses =
  'absolute inset-0 z-0 bg-black/50 opacity-0 transition-opacity duration-200 ease-out data-[state=open]:opacity-100 motion-reduce:transition-none';

/** `transform` carries the stack depth from styles.scss. `scale` and `opacity` carry enter and exit. */
const content = [
  'relative z-10 flex w-full min-h-0 flex-col',
  'opacity-0 scale-95 transition-[opacity,scale,transform] duration-200 ease-out',
  'data-[state=closed]:pointer-events-none data-[state=open]:opacity-100 data-[state=open]:scale-100',
  'motion-reduce:transition-none',
  'has-[[data-dialog-close]]:[&_[data-dialog-header]]:pe-14',
].join(' ');

const sizes: Record<DialogSize, string> = {
  sm: 'max-w-sm',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
  full: 'max-w-none h-full',
};

const placements: Record<DialogPlacement, string> = {
  center: 'self-center max-h-full',
  top: 'self-start mt-[8dvh] max-h-[calc(100%-8dvh)]',
};

export function dialogContentClasses(
  variant: DialogVariant,
  size: DialogSize,
  placement: DialogPlacement,
): string {
  return cn(
    cardBaseClasses,
    variant === 'standard'
      ? 'surface-paper bg-paper text-paper-foreground frame-simple frame-w-4 frame-all rounded-none shadow-sm'
      : cardClasses(variant),
    content,
    sizes[size],
    placements[placement],
  );
}

export const dialogHeaderClasses =
  'flex shrink-0 flex-col gap-1 px-6 pt-6 pb-2';

/** The one region that scrolls, so the header and footer stay in view. */
export const dialogBodyClasses = 'min-h-0 flex-1 overflow-y-auto px-6 py-4';

export const dialogFooterClasses =
  'flex shrink-0 flex-wrap items-center justify-end gap-2 px-6 pt-2 pb-6';

export const dialogTitleClasses =
  'font-heading text-lg leading-tight font-semibold text-foreground';

export const dialogDescriptionClasses = 'text-sm text-muted-foreground';

export const dialogCloseClasses = cn(
  buttonBaseClasses,
  iconButtonSizeClasses('sm'),
  buttonClasses('text', 'tertiary'),
  'absolute end-3 top-3',
);

export const dialogCloseIconClasses = iconButtonIconClasses('sm');
