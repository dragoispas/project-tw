import { cn } from 'cn';
import type { ComponentProps } from 'react';

import {
  dividerBaseClasses,
  dividerBladeRightClasses,
  dividerBladeShortClasses,
  dividerCrestClasses,
  dividerLozengeClasses,
} from '../styles';
import type { DividerCrestProps } from '../types';

export const DividerElegant = ({ className, ...rest }: DividerCrestProps) => (
  <div
    {...(rest as ComponentProps<'div'>)}
    role='separator'
    className={cn(dividerBaseClasses, dividerCrestClasses, className)}
  >
    <span aria-hidden='true' className={dividerBladeShortClasses} />
    <span aria-hidden='true' className={dividerLozengeClasses} />
    <span
      aria-hidden='true'
      className={cn(dividerBladeShortClasses, dividerBladeRightClasses)}
    />
  </div>
);

DividerElegant.displayName = 'DividerElegant';
