import type { HTMLAttributes } from 'react';

export type ContentAlignment = 'left' | 'right' | 'center';

export interface PriceProps extends HTMLAttributes<HTMLDivElement> {
  description?: string;
  price?: string;
  period?: string;
  alignment?: ContentAlignment;
}
