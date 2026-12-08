import type { ComponentProps } from 'react';

/** Host element for the structure primitives. */
export type StructureTag = keyof HTMLElementTagNameMap;

/**
 * Props for a component that renders `as` and forwards that element's attributes.
 * `Own` wins when a name overlaps a DOM attribute.
 */
export type PolymorphicProps<T extends StructureTag, Own extends object> = Own &
  Omit<ComponentProps<T>, keyof Own | 'as'> & {
    as?: T;
  };
