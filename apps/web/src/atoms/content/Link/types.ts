import type { AnchorHTMLAttributes } from 'react';

import type { TextColor } from '@atoms/content/tokens';

export type LinkUnderline = 'always' | 'hover' | 'none';

export interface LinkProps extends Omit<
  AnchorHTMLAttributes<HTMLAnchorElement>,
  'color' | 'href'
> {
  href: string;
  color?: TextColor;
  underline?: LinkUnderline;
  external?: boolean;
}

export type { TextColor as LinkColor };
