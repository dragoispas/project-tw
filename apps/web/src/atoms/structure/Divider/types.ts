import type { ComponentProps, Ref } from 'react';

/** `custom` applies no built-in color classes, letting `className` fully control appearance. */
export type DividerColor = 'border' | 'muted' | 'custom';

export type DividerOrientation = 'horizontal' | 'vertical';

/** `simple` is the plain rule. `elegant` is the lozenge crest. `ornate` is the star crest. */
export type DividerVariant = 'simple' | 'elegant' | 'ornate';

type DividerOwn = {
  variant?: DividerVariant;
  /** Used by `simple`. The crests are horizontal. */
  orientation?: DividerOrientation;
  /** Used by `simple`. The crests are painted with this same default, `border`. */
  color?: DividerColor;
};

export type DividerProps = DividerOwn &
  Omit<
    ComponentProps<'div'>,
    keyof DividerOwn | 'color' | 'children' | 'ref'
  > & {
    ref?: Ref<HTMLElement | null>;
  };

export type DividerSimpleProps = Omit<DividerProps, 'variant'>;

export type DividerCrestProps = Omit<
  DividerProps,
  'variant' | 'orientation' | 'color'
>;
