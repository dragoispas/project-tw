import { IconChevronDown } from '@tabler/icons-react';
import { cn } from 'cn';
import { Children, useId, useMemo, useState } from 'react';

import { DropdownMenu, Tooltip } from '@atoms';
import {
  sidebarFlyoutDefaults,
  sidebarRailInset,
} from '@components/Sidebar/defaults';
import {
  sidebarChevronClasses,
  sidebarCollapseClasses,
  sidebarCollapseInnerClasses,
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
import { useFlyout } from './useFlyout';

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
  const flyout = useFlyout({ id: panelId });
  const hasPanel = !href && Children.toArray(children).length > 0;
  const expanded = collapsed ? flyout.open : open;
  const section = useMemo(() => ({ closeFlyout: flyout.close }), [flyout.close]);

  const row = hasPanel ? (
    <SidebarRow
      icon={icon}
      iconClass={sidebarSectionIconClasses}
      suffix={<IconChevronDown className={sidebarChevronClasses} aria-hidden='true' />}
      className={sidebarSectionTriggerClasses}
      data-active={active || undefined}
      aria-expanded={expanded}
      aria-controls={expanded ? panelId : undefined}
      onClick={() => {
        // On the rail, the flyout's own click interaction handles the press.
        if (!collapsed) setOpen((current) => !current);
      }}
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
    <div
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
      {hasPanel && !collapsed && (
        <div className={sidebarCollapseClasses(open)} inert={!open}>
          <div className={sidebarCollapseInnerClasses}>
            <div id={panelId} className={cn(sidebarPanelClasses, panelClass)}>
              <SidebarSectionContext.Provider value={section}>
                {children}
              </SidebarSectionContext.Provider>
            </div>
          </div>
        </div>
      )}
      {hasPanel && collapsed && (
        <FloatingPanel
          host={flyout.host}
          defaults={sidebarFlyoutDefaults}
          align={align}
          sideOffset={
            (sideOffset ?? sidebarFlyoutDefaults.sideOffset) + sidebarRailInset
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
    </div>
  );
};

SidebarSection.displayName = 'Sidebar.Section';
