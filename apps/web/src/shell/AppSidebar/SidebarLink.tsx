import type { ReactNode } from 'react';
import { useLinkClickHandler, useLocation } from 'react-router';

import { Sidebar } from '@components/Sidebar';

/**
 * One destination in the app sidebar. The section renders an anchor, and the click handler on
 * the section keeps that navigation inside the app.
 */
export function SidebarLink({
  to,
  title,
  icon,
  match = 'exact',
}: {
  to: string;
  title: string;
  icon: ReactNode;
  match?: 'exact' | 'prefix';
}) {
  const { pathname } = useLocation();
  const onClick = useLinkClickHandler<HTMLDivElement>(to);
  const active =
    match === 'prefix'
      ? pathname === to || pathname.startsWith(`${to}/`)
      : pathname === to;

  return (
    <Sidebar.Section
      icon={icon}
      title={title}
      href={to}
      active={active}
      onClick={onClick}
    />
  );
}
