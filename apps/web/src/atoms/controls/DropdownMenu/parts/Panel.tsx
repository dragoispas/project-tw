import { FloatingList } from '@floating-ui/react';
import { cn } from 'cn';

import { dropdownContentClasses } from '@atoms/controls/DropdownMenu/styles';
import type { DropdownMenuContentProps } from '@atoms/controls/DropdownMenu/types';
import { FloatingPanel, type FloatingContentDefaults } from '@lib/floating';
import { MenuListContext, useMenuContext } from './context';

interface MenuPanelProps extends DropdownMenuContentProps {
  defaults: FloatingContentDefaults;
}

/**
 * The item list of one menu level. A root menu focuses its first item when it opens. A submenu
 * opened by hover leaves focus on the sub trigger.
 */
export const MenuPanel = ({
  defaults,
  className,
  children,
  ...rest
}: MenuPanelProps) => {
  const menu = useMenuContext();

  return (
    <FloatingPanel
      host={menu}
      nodeId={menu.nodeId}
      defaults={defaults}
      focusManager={{ modal: false, initialFocus: menu.nested ? -1 : 0 }}
      className={cn(dropdownContentClasses, className)}
      {...rest}
    >
      <FloatingList elementsRef={menu.elementsRef} labelsRef={menu.labelsRef}>
        <MenuListContext.Provider value={menu}>
          {children}
        </MenuListContext.Provider>
      </FloatingList>
    </FloatingPanel>
  );
};
