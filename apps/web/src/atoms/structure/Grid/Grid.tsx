import { cn } from 'cn';
import type { ElementType } from 'react';

import type { StructureTag } from '@atoms/structure/polymorphic';
import { gridBaseClasses, gridClasses } from './styles';
import type { GridProps } from './types';

export const Grid = <T extends StructureTag = 'div'>({
  as,
  cols = 1,
  gap = 'none',
  align,
  justify,
  className,
  ...rest
}: GridProps<T>) => {
  const Tag = (as ?? 'div') as ElementType;

  return (
    <Tag
      {...(Tag === 'button' ? { type: 'button' } : {})}
      className={cn(
        gridBaseClasses,
        gridClasses(cols, gap, align, justify),
        className,
      )}
      {...rest}
    />
  );
};

Grid.displayName = 'Grid';
