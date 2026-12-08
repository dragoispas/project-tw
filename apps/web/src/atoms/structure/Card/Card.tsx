import { cn } from 'cn';
import type { ReactElement } from 'react';

import { Box, type BoxProps } from '@atoms/structure/Box';
import type { StructureTag } from '@atoms/structure/polymorphic';
import {
  CardActions,
  CardContent,
  CardHeader,
  CardLink,
  CardMedia,
} from './parts';
import { cardBaseClasses, cardClasses } from './styles';
import type { CardProps } from './types';

const CardRoot = <T extends StructureTag = 'article'>({
  as,
  variant = 'standard',
  className,
  ...rest
}: CardProps<T>) => {
  const shell = {
    as: (as ?? 'article') as T,
    className: cn(cardBaseClasses, cardClasses(variant), className),
    ...rest,
  } as BoxProps<T>;

  return <Box {...shell} />;
};

CardRoot.displayName = 'Card';

type CardComponent = {
  <T extends StructureTag = 'article'>(props: CardProps<T>): ReactElement;
  Header: typeof CardHeader;
  Media: typeof CardMedia;
  Content: typeof CardContent;
  Actions: typeof CardActions;
  Link: typeof CardLink;
};

export const Card = Object.assign(CardRoot, {
  Header: CardHeader,
  Media: CardMedia,
  Content: CardContent,
  Actions: CardActions,
  Link: CardLink,
}) as CardComponent;
