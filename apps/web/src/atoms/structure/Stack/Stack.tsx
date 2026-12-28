import { cn } from 'cn';

import { structureHost } from '@lib/structureHost';
import type { StructureTag } from '@atoms/structure/polymorphic';
import { stackBaseClasses, stackClasses } from './styles';
import type { StackProps } from './types';

export const Stack = <T extends StructureTag = 'div'>({
  as,
  direction = 'column',
  gap = 'none',
  align,
  justify,
  wrap = false,
  className,
  ...rest
}: StackProps<T>) => {
  const { Tag, hostProps } = structureHost(as);

  return (
    <Tag
      {...hostProps}
      className={cn(
        stackBaseClasses,
        stackClasses(direction, gap, align, justify, wrap),
        className,
      )}
      {...rest}
    />
  );
};

Stack.displayName = 'Stack';
