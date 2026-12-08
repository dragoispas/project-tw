import { cn } from 'cn';
import type { HTMLAttributes } from 'react';

import { Link } from '@atoms/content/Link';
import { ChipAddon } from './parts';
import { chipBaseClasses, chipClasses, chipCursorClass } from './styles';
import type { ChipProps } from './types';

const ChipRoot = ({
  variant = 'filled',
  color = 'primary',
  size = 'md',
  className,
  target,
  rel,
  href,
  children,
  ...rest
}: ChipProps) => {
  const classes = cn(
    chipBaseClasses,
    chipCursorClass(href),
    chipClasses(variant, color, size),
    className,
  );

  if (href) {
    return (
      <Link
        href={href}
        color='custom'
        underline='none'
        className={classes}
        target={target}
        rel={rel ?? (target ? 'noopener noreferrer' : undefined)}
        {...rest}
      >
        {children}
      </Link>
    );
  }

  return (
    <span className={classes} {...(rest as HTMLAttributes<HTMLSpanElement>)}>
      {children}
    </span>
  );
};

export const Chip = Object.assign(ChipRoot, {
  Addon: ChipAddon,
});
