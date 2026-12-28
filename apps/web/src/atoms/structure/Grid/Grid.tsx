import { cn } from 'cn';

import { structureHost } from '@lib/structureHost';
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
  const { Tag, hostProps } = structureHost(as);

  return (
    <Tag
      {...hostProps}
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
