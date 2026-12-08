import type { AnchorHTMLAttributes, HTMLAttributes, ReactNode } from 'react';

export type ChipVariant = 'filled' | 'outline' | 'text';

export type ChipColor =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'glass'
  | 'custom';

export type ChipSize = 'sm' | 'md';

export interface ChipProps extends Omit<
  AnchorHTMLAttributes<HTMLAnchorElement>,
  'color'
> {
  variant?: ChipVariant;
  color?: ChipColor;
  size?: ChipSize;
}

export interface ChipAddonProps extends HTMLAttributes<HTMLSpanElement> {
  children?: ReactNode;
}
