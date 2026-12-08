import type { ComponentProps, Ref } from 'react';

/** `custom` applies no built-in color classes, letting `className` fully control appearance. */
export type DividerColor = 'border' | 'muted' | 'custom';

export type DividerOrientation = 'horizontal' | 'vertical';

type DividerOwn = {
  orientation?: DividerOrientation;
  color?: DividerColor;
};

export type DividerProps = DividerOwn &
  Omit<
    ComponentProps<'div'>,
    keyof DividerOwn | 'color' | 'children' | 'ref'
  > & {
    ref?: Ref<HTMLElement | null>;
  };
