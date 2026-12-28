import { cn } from 'cn';

import { structureHost } from '@lib/structureHost';
import type { StructureTag } from '@atoms/structure/polymorphic';
import { boxBaseClasses, boxClasses } from './styles';
import type { BoxProps } from './types';

export const Box = <T extends StructureTag = 'div'>({
  as,
  padding,
  rounded,
  surface,
  className,
  ...rest
}: BoxProps<T>) => {
  const { Tag, hostProps } = structureHost(as);

  return (
    <Tag
      {...hostProps}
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
