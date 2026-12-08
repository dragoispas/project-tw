import { cn } from 'cn';
import type { ComponentProps } from 'react';

import { dividerBaseClasses, dividerClasses } from './styles';
import type { DividerProps } from './types';

export const Divider = ({
  orientation = 'horizontal',
  color = 'border',
  className,
  ...rest
}: DividerProps) => {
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

Divider.displayName = 'Divider';
