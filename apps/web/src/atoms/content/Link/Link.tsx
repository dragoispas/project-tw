import { cn } from 'cn';

import { linkBaseClasses, linkClasses } from './styles';
import type { LinkProps } from './types';

export const Link = ({
  href,
  color = 'primary',
  underline = 'hover',
  external = false,
  className,
  target,
  rel,
  ...rest
}: LinkProps) => (
  <a
    href={href}
    className={cn(linkBaseClasses, linkClasses(color, underline), className)}
    target={external ? '_blank' : target}
    rel={external ? 'noopener noreferrer' : rel}
    {...rest}
  />
);
