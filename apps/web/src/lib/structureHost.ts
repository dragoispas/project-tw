import type { ElementType } from 'react';

/** The tag a structure primitive renders, and the button type that tag needs. */
export function structureHost(
  as: keyof HTMLElementTagNameMap | undefined,
  fallback: keyof HTMLElementTagNameMap = 'div',
) {
  const Tag = (as ?? fallback) as ElementType;

  return {
    Tag,
    hostProps: Tag === 'button' ? ({ type: 'button' } as const) : {},
  };
}
