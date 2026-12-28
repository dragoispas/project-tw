import { cn } from 'cn';
import type { ComponentProps } from 'react';

import { cardLinkClasses } from '../styles';

/** Place this inside the card title. The card does not choose a link target for you. */
export const CardLink = ({
  className,
  rel,
  target,
  ...rest
}: ComponentProps<'a'>) => {
  return (
    <a
      {...rest}
      data-slot='card-link'
      target={target}
      rel={rel ?? (target ? 'noopener noreferrer' : undefined)}
      className={cn(cardLinkClasses, className)}
    />
  );
};

CardLink.displayName = 'Card.Link';
