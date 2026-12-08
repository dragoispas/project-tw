import { cn } from 'cn';
import type { MouseEvent } from 'react';

import {
  sidebarItemClasses,
  sidebarItemIconClasses,
  sidebarItemSuffixClasses,
} from '@components/Sidebar/styles';
import type { SidebarItemProps } from '@components/Sidebar/types';
import { useSidebarSectionContext } from './context';
import { SidebarRow } from './Row';

/**
 * A link, or a button when it has no `href`. Inside a section's flyout, activating it closes the
 * flyout.
 */
export const SidebarItem = ({
  icon,
  active = false,
  suffix,
  className,
  onClick,
  ...rest
}: SidebarItemProps) => {
  const section = useSidebarSectionContext();

  return (
    <SidebarRow
      icon={icon}
      iconClass={sidebarItemIconClasses}
      suffix={suffix}
      suffixClass={sidebarItemSuffixClasses}
      className={cn(sidebarItemClasses, className)}
      aria-current={active ? 'page' : undefined}
      onClick={(event: MouseEvent<HTMLElement>) => {
        onClick?.(event);
        section?.closeFlyout();
      }}
      {...rest}
    />
  );
};

SidebarItem.displayName = 'Sidebar.Item';
