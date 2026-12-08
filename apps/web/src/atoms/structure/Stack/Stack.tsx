import { cn } from 'cn';
import type { ElementType } from 'react';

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
  const Tag = (as ?? 'div') as ElementType;

  return (
    <Tag
      {...(Tag === 'button' ? { type: 'button' } : {})}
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
