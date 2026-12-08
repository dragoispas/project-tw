import { FloatingNode } from '@floating-ui/react';
import type { ReactNode } from 'react';

import { MenuContext } from './context';
import { useMenu, type UseMenuOptions } from './useMenu';

interface MenuNodeProps extends UseMenuOptions {
  children?: ReactNode;
}

/** Registers one menu level in the tree and provides it to its trigger and panel. */
export const MenuNode = ({ children, ...options }: MenuNodeProps) => {
  const menu = useMenu(options);

  return (
    <FloatingNode id={menu.nodeId}>
      <MenuContext.Provider value={menu}>{children}</MenuContext.Provider>
    </FloatingNode>
  );
};
