import type { HTMLAttributes } from 'react';

import type { TextAlign, TextColor } from '@atoms/content/tokens';

export type TextVariant =
  | 'display'
  | 'h1'
  | 'h2'
  | 'h3'
  | 'h4'
  | 'h5'
  | 'h6'
  | 'body'
  | 'bodySm'
  | 'caption'
  | 'label'
  | 'overline';

export type TextAs =
  | 'p'
  | 'span'
  | 'h1'
  | 'h2'
  | 'h3'
  | 'h4'
  | 'h5'
  | 'h6'
  | 'label'
  | 'div';

export interface TextProps extends Omit<HTMLAttributes<HTMLElement>, 'color'> {
  as?: TextAs;
  variant?: TextVariant;
  color?: TextColor;
  align?: TextAlign;
}

export type { TextAlign, TextColor };
