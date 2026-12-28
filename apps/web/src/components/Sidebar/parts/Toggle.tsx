import {
  IconLayoutSidebarLeftCollapse,
  IconLayoutSidebarLeftExpand,
} from '@tabler/icons-react';
import { cn } from 'cn';

import { IconButton } from '@atoms';
import { SIDEBAR_DEFAULTS } from '@components/Sidebar/constants';
import {
  sidebarToggleClasses,
  sidebarToggleCollapseGlyphClasses,
  sidebarToggleExpandGlyphClasses,
  sidebarToggleIconBoxClasses,
} from '@components/Sidebar/styles';
import type { SidebarToggleProps } from '@components/Sidebar/types';
import { useSidebarContext } from './context';

/**
 * Collapses and expands the sidebar. The two glyphs crossfade on the root's `data-state`. It
 * reports the state through `aria-expanded`.
 */
export const SidebarToggle = ({
  label = SIDEBAR_DEFAULTS.toggleLabel,
  size = 'sm',
  collapseIcon = <IconLayoutSidebarLeftCollapse />,
  expandIcon = <IconLayoutSidebarLeftExpand />,
  className,
  onClick,
  ...rest
}: SidebarToggleProps) => {
  const { id, collapsed, setCollapsed } = useSidebarContext();

  return (
    <IconButton
      variant='text'
      color='custom'
      label={label}
      size={size}
      aria-expanded={!collapsed}
      aria-controls={id}
      className={cn(sidebarToggleClasses, className)}
      icon={
        <span className={sidebarToggleIconBoxClasses} aria-hidden='true'>
          <span className={sidebarToggleCollapseGlyphClasses}>
            {collapseIcon}
          </span>
          <span className={sidebarToggleExpandGlyphClasses}>{expandIcon}</span>
        </span>
      }
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) setCollapsed(!collapsed);
      }}
      {...rest}
    />
  );
};

SidebarToggle.displayName = 'Sidebar.Toggle';
