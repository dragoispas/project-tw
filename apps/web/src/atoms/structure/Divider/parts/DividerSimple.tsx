import { cn } from 'cn';
import type { ComponentProps } from 'react';

import { dividerBaseClasses, dividerClasses } from '../styles';
import type { DividerSimpleProps } from '../types';

export const DividerSimple = ({
  orientation = 'horizontal',
  color = 'border',
  className,
  ...rest
}: DividerSimpleProps) => {
  const classes = cn(
    dividerBaseClasses,
    dividerClasses(orientation, color),
    className,
  );

  if (orientation === 'horizontal') {
    return <hr className={classes} {...(rest as ComponentProps<'hr'>)} />;
  }

  return (
    <div
      {...(rest as ComponentProps<'div'>)}
      role='separator'
      aria-orientation='vertical'
      className={classes}
    />
  );
};

DividerSimple.displayName = 'DividerSimple';
