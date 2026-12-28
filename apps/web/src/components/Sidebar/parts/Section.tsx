import { IconChevronDown } from '@tabler/icons-react';
import { cn } from 'cn';
import { Children, useId, useMemo, useState, type MouseEvent } from 'react';

import { DropdownMenu, Stack, Tooltip, TransitionCollapse } from '@atoms';
import {
  SIDEBAR_FLYOUT_DEFAULTS,
  SIDEBAR_RAIL_INSET,
} from '@components/Sidebar/constants';
import { useFlyout, useSectionRail } from '@components/Sidebar/hooks';
import {
  sidebarChevronClasses,
  sidebarFlyoutClasses,
  sidebarPanelClasses,
  sidebarSectionClasses,
  sidebarSectionIconClasses,
  sidebarSectionTriggerClasses,
} from '@components/Sidebar/styles';
import type { SidebarSectionProps } from '@components/Sidebar/types';
import { FloatingPanel, FloatingTrigger } from '@lib/floating';
import { SidebarSectionContext, useSidebarContext } from './context';
import { SidebarRow } from './Row';

/**
 * One row of the navigation. With `href` it is a link. With children it is a disclosure: expanded,
 * the row toggles an inline panel, and on the rail it opens the panel as a flyout beside the rail.
 * A link row shows its title in a tooltip on the rail.
 */
export const SidebarSection = ({
  icon,
  title,
  href,
  active = false,
  defaultOpen = false,
  align,
  sideOffset,
  panelClass,
  className,
  children,
  ...rest
}: SidebarSectionProps) => {
  const { collapsed } = useSidebarContext();
  const [open, setOpen] = useState(defaultOpen);
  const panelId = useId();
  const hasPanel = !href && Children.toArray(children).length > 0;
  const rail = useSectionRail({ collapsed, open, enabled: hasPanel });
  const flyout = useFlyout({ id: panelId, enabled: hasPanel && rail.parked });
  const expanded = collapsed ? flyout.open : open;
  const section = useMemo(() => ({ closeFlyout: flyout.close }), [flyout.close]);

  const onPanelTriggerClick = (event: MouseEvent<HTMLElement>) => {
    if (!collapsed) {
      setOpen((current) => !current);
      return;
    }

    // A press during the close parks the inline panel, then opens it as a flyout.
    if (!rail.parked) {
      rail.park();
      flyout.openFlyout(event.detail === 0);
    }
  };

  const row = hasPanel ? (
    <SidebarRow
      icon={icon}
      iconClass={sidebarSectionIconClasses}
      suffix={<IconChevronDown className={sidebarChevronClasses} aria-hidden='true' />}
      className={sidebarSectionTriggerClasses}
      data-active={active || undefined}
      aria-expanded={expanded}
      aria-controls={expanded ? panelId : undefined}
      onClick={onPanelTriggerClick}
      onKeyDown={flyout.onTriggerKeyDown}
    >
      {title}
    </SidebarRow>
  ) : (
    <SidebarRow
      icon={icon}
      iconClass={sidebarSectionIconClasses}
      className={sidebarSectionTriggerClasses}
      href={href}
      aria-current={href && active ? 'page' : undefined}
    >
      {title}
    </SidebarRow>
  );

  return (
    <Stack
      className={cn(sidebarSectionClasses, className)}
      data-open={hasPanel && open ? '' : undefined}
      {...rest}
    >
      {hasPanel ? (
        <FloatingTrigger host={flyout.host}>{row}</FloatingTrigger>
      ) : (
        // The tooltip stays mounted so the row is not remounted when the rail collapses. Its
        // content only exists on the rail, where the label is faded out.
        <Tooltip>
          <Tooltip.Trigger>{row}</Tooltip.Trigger>
          {collapsed && <Tooltip.Content side='right'>{title}</Tooltip.Content>}
        </Tooltip>
      )}
      {hasPanel && rail.showingInline && (
        <TransitionCollapse
          ref={rail.collapseRef}
          collapsed={rail.trackCollapsed}
          duration={rail.duration}
          onTransitionEnd={rail.onTransitionEnd}
        >
          <Stack id={panelId} className={cn(sidebarPanelClasses, panelClass)}>
            <SidebarSectionContext.Provider value={section}>
              {children}
            </SidebarSectionContext.Provider>
          </Stack>
        </TransitionCollapse>
      )}
      {hasPanel && rail.parked && (
        <FloatingPanel
          host={flyout.host}
          defaults={SIDEBAR_FLYOUT_DEFAULTS}
          align={align}
          sideOffset={
            (sideOffset ?? SIDEBAR_FLYOUT_DEFAULTS.sideOffset) + SIDEBAR_RAIL_INSET
          }
          focusManager={{
            modal: false,
            initialFocus: flyout.byKeyboard ? 0 : -1,
          }}
          id={panelId}
          role='group'
          aria-label={title}
          className={cn(sidebarFlyoutClasses, panelClass)}
        >
          <SidebarSectionContext.Provider value={section}>
            <DropdownMenu.Label>{title}</DropdownMenu.Label>
            {children}
          </SidebarSectionContext.Provider>
        </FloatingPanel>
      )}
    </Stack>
  );
};

SidebarSection.displayName = 'Sidebar.Section';
