import { cn } from 'cn';
import type { ElementType } from 'react';

import type { StructureTag } from '@atoms/structure/polymorphic';
import { boxBaseClasses, boxClasses } from './styles';
import type { BoxProps } from './types';

export const Box = <T extends StructureTag = 'div'>({
  as,
  padding = 'none',
  rounded = 'none',
  surface = 'transparent',
  className,
  ...rest
}: BoxProps<T>) => {
  const Tag = (as ?? 'div') as ElementType;

  return (
    <Tag
      {...(Tag === 'button' ? { type: 'button' } : {})}
      className={cn(
        boxBaseClasses,
        boxClasses(padding, rounded, surface),
        className,
      )}
      {...rest}
    />
  );
};

Box.displayName = 'Box';
