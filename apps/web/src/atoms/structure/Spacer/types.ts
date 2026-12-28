import type { ComponentProps } from 'react';

import type { SpacingScale } from '@atoms/structure/tokens';

export type SpacerAxis = 'x' | 'y' | 'both';

export interface SpacerProps extends Omit<ComponentProps<'div'>, 'children'> {
  axis?: SpacerAxis;
  size?: SpacingScale;
}
