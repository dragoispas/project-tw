import { cn } from 'cn';
import { useId } from 'react';

import { Box } from '@atoms';
import { sidebarDefaults } from './defaults';
import {
  SidebarContent,
  SidebarContext,
  SidebarFooter,
  SidebarHeader,
  SidebarItem,
  SidebarSection,
  SidebarToggle,
  useSidebar,
} from './parts';
import { sidebarClasses } from './styles';
import type { SidebarProps } from './types';

const SidebarRoot = ({
  collapsed,
  defaultCollapsed = sidebarDefaults.collapsed,
  onCollapsedChange,
  label = sidebarDefaults.label,
  id,
  className,
  children,
  ...rest
}: SidebarProps) => {
  const generatedId = useId();
  const sidebar = useSidebar({
    id: id ?? generatedId,
    label,
    collapsed,
    defaultCollapsed,
    onCollapsedChange,
  });

  return (
    <SidebarContext.Provider value={sidebar}>
      <Box
        as='aside'
        id={sidebar.id}
        data-state={sidebar.collapsed ? 'collapsed' : 'expanded'}
        className={cn(sidebarClasses, className)}
        {...rest}
      >
        {children}
      </Box>
    </SidebarContext.Provider>
  );
};

SidebarRoot.displayName = 'Sidebar';

export const Sidebar = Object.assign(SidebarRoot, {
  Header: SidebarHeader,
  Content: SidebarContent,
  Footer: SidebarFooter,
  Section: SidebarSection,
  Item: SidebarItem,
  Toggle: SidebarToggle,
});
