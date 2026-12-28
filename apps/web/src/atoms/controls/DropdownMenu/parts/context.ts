import { createContext, useContext, type RefObject } from 'react';

import type { FloatingHost } from '@lib/floating';

/** One menu level: the root menu or a submenu. */
export interface MenuContextValue extends FloatingHost {
  nodeId: string | undefined;
  nested: boolean;
  activeIndex: number | null;
  elementsRef: RefObject<Array<HTMLElement | null>>;
  labelsRef: RefObject<Array<string | null>>;
  closeOnSelect: boolean;
  loop: boolean;
}

/** The menu a trigger or panel belongs to. A `Sub` provides its own. */
export const MenuContext = createContext<MenuContextValue | null>(null);

/** The menu whose panel an item is in. A sub trigger is an item of the parent menu. */
export const MenuListContext = createContext<MenuContextValue | null>(null);

export function useMenuContext() {
  const value = useContext(MenuContext);

  if (!value) {
    throw new Error('DropdownMenu parts must be rendered inside <DropdownMenu>.');
  }

  return value;
}

export function useMenuListContext() {
  const value = useContext(MenuListContext);

  if (!value) {
    throw new Error(
      'DropdownMenu items must be rendered inside <DropdownMenu.Content>.',
    );
  }

  return value;
}
