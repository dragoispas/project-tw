import { createContext, useContext, type Dispatch, type SetStateAction } from 'react';

export interface SidebarContextValue {
  /** The root's id. `Sidebar.Toggle` points `aria-controls` at it. */
  id: string;
  /** Names the navigation landmark. */
  label: string;
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
  /** The section whose flyout is open. Only one flyout is open at a time. */
  flyout: string | null;
  setFlyout: Dispatch<SetStateAction<string | null>>;
}

export const SidebarContext = createContext<SidebarContextValue | null>(null);

export function useSidebarContext() {
  const value = useContext(SidebarContext);

  if (!value) {
    throw new Error('Sidebar parts must be rendered inside <Sidebar>.');
  }

  return value;
}

export interface SidebarSectionContextValue {
  /** Closes the section's flyout. It does nothing while the flyout is shut. */
  closeFlyout: () => void;
}

/** Provided by a section with a panel, so an item inside it can close the flyout. */
export const SidebarSectionContext =
  createContext<SidebarSectionContextValue | null>(null);

export function useSidebarSectionContext() {
  return useContext(SidebarSectionContext);
}
