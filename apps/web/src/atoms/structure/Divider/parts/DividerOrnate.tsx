import { cn } from 'cn';
import type { ComponentProps } from 'react';

import {
  dividerBaseClasses,
  dividerBladeClasses,
  dividerBladeRightClasses,
  dividerCrestClasses,
  dividerStarBackClasses,
  dividerStarClasses,
  dividerStarWrapClasses,
} from '../styles';
import type { DividerCrestProps } from '../types';

export const DividerOrnate = ({ className, ...rest }: DividerCrestProps) => (
  <div
    {...(rest as ComponentProps<'div'>)}
    role='separator'
    className={cn(dividerBaseClasses, dividerCrestClasses, className)}
  >
    <span aria-hidden='true' className={dividerBladeClasses} />
    <span aria-hidden='true' className={dividerStarWrapClasses}>
      <span className={cn(dividerStarClasses, dividerStarBackClasses)} />
      <span className={dividerStarClasses} />
    </span>
    <span
      aria-hidden='true'
      className={cn(dividerBladeClasses, dividerBladeRightClasses)}
    />
  </div>
);

DividerOrnate.displayName = 'DividerOrnate';
