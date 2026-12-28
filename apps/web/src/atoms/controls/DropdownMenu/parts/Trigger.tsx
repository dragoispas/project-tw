import type { DropdownMenuTriggerProps } from '@atoms/controls/DropdownMenu/types';
import { FloatingTrigger } from '@lib/floating';
import { useMenuContext } from './context';

export const DropdownMenuTrigger = ({ children }: DropdownMenuTriggerProps) => {
  const menu = useMenuContext();

  return <FloatingTrigger host={menu}>{children}</FloatingTrigger>;
};

DropdownMenuTrigger.displayName = 'DropdownMenu.Trigger';
