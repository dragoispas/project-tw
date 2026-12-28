import type { HTMLAttributes, MouseEventHandler, ReactNode } from 'react';

import type { ButtonProps } from '@atoms/controls/Button/types';
import type { IconButtonProps } from '@atoms/controls/IconButton/types';
import type { FloatingAlign } from '@lib/floating';

/**
 * The root carries `group/sidebar` and `data-state="expanded" | "collapsed"`, so any child can
 * react with `group-data-[state=collapsed]/sidebar:*`. Override `--sidebar-width` and
 * `--sidebar-collapsed-width` through `className` or `style`.
 */
export interface SidebarProps extends HTMLAttributes<HTMLElement> {
  /** Controlled state. `true` is the icon rail. Pair it with `onCollapsedChange`. */
  collapsed?: boolean;
  /** The starting state when `collapsed` is not passed. Defaults to expanded. */
  defaultCollapsed?: boolean;
  /** Called with the next state when `Sidebar.Toggle` is pressed. */
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Accessible name of the navigation landmark. Defaults to `Sidebar`. */
  label?: string;
}

/** Header, content, and footer. `className` styles the region. */
export type SidebarRegionProps = HTMLAttributes<HTMLElement>;

export interface SidebarSectionProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'title'
> {
  /** Stays visible on the icon rail, so it is required. A Tabler icon, or any SVG. */
  icon: ReactNode;
  /** Row label when expanded, flyout heading when collapsed, and the accessible name on the rail. */
  title: string;
  /** Renders the row as a link. A link section has no panel and ignores `children`. */
  href?: string;
  /**
   * Marks the current page. On a link section it sets `aria-current="page"`. On a section with a
   * panel it highlights the row, because the panel's items are not mounted on the rail.
   */
  active?: boolean;
  /** Expanded mode only: start with the panel open. */
  defaultOpen?: boolean;
  /** Flyout alignment against the row on the rail. Defaults to `start`. */
  align?: FloatingAlign;
  /** Gap between the rail and the flyout, in pixels. Defaults to 8. */
  sideOffset?: number;
  /** Classes for the panel, inline or flyout. */
  panelClass?: string;
}

export interface SidebarItemProps extends Omit<
  ButtonProps,
  'variant' | 'color' | 'size' | 'text' | 'onClick'
> {
  /** A Tabler icon, or any SVG. */
  icon?: ReactNode;
  /** Sets `aria-current="page"`. */
  active?: boolean;
  /** A trailing mark. It fades with the label on the rail. */
  suffix?: ReactNode;
  /** Runs before a flyout closes. The item renders a link or a button, so the target is an `HTMLElement`. */
  onClick?: MouseEventHandler<HTMLElement>;
}

export interface SidebarToggleProps extends Omit<
  IconButtonProps,
  'label' | 'icon' | 'variant' | 'color' | 'href' | 'target' | 'onClick'
> {
  /** Accessible name. The current state is announced through `aria-expanded`. */
  label?: string;
  /** Runs before the sidebar changes state. Call `preventDefault` to keep the state. */
  onClick?: MouseEventHandler<HTMLElement>;
  /** Shown while expanded. Defaults to the Tabler collapse glyph. */
  collapseIcon?: ReactNode;
  /** Shown on the rail. Defaults to the Tabler expand glyph. */
  expandIcon?: ReactNode;
}

/** A button row. Section triggers and items are both this. */
export interface SidebarRowProps extends Omit<
  ButtonProps,
  'variant' | 'color' | 'size' | 'text'
> {
  icon?: ReactNode;
  iconClass?: string;
  suffix?: ReactNode;
  suffixClass?: string;
}
