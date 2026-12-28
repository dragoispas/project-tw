import type { ReactNode } from 'react';

import type {
  ButtonProps,
  ButtonSize,
  IconButtonSize,
} from '@atoms/controls/Button/types';

export type { ButtonSize, IconButtonSize };

export interface IconButtonProps extends Omit<
  ButtonProps,
  'text' | 'size' | 'children'
> {
  /** Accessible name announced to assistive technology. */
  label: string;
  /** A Tabler icon element, or any SVG. It is sized to match `size`. */
  icon: ReactNode;
  /** Extra classes for the icon element. */
  iconClass?: string;
  /** Square size. `xs` is 24px. Defaults to `sm` (40px). */
  size?: IconButtonSize;
}
