import { useFloatingTree, useListItem } from '@floating-ui/react';
import { cn } from 'cn';
import type { MouseEvent } from 'react';

import {
  dropdownItemClasses,
  dropdownItemIconClasses,
} from '@atoms/controls/DropdownMenu/styles';
import type { DropdownMenuItemProps } from '@atoms/controls/DropdownMenu/types';
import { useMenuListContext } from './context';

export const DropdownMenuItem = ({
  href,
  disabled = false,
  closeOnSelect,
  value,
  icon,
  target,
  rel,
  download,
  onSelect,
  onClick,
  className,
  children,
  ...rest
}: DropdownMenuItemProps) => {
  const menu = useMenuListContext();
  const tree = useFloatingTree();
  // Disabled items are skipped by typeahead.
  const item = useListItem({ label: disabled ? null : undefined });
  const active = menu.activeIndex === item.index;
  const itemProps = menu.getItemProps({
    ...rest,
    role: 'menuitem',
    tabIndex: active ? 0 : -1,
    className: cn(dropdownItemClasses, className),
    'aria-disabled': disabled || undefined,
    onClick: (event: MouseEvent<HTMLElement>) => {
      onClick?.(event);

      if (event.defaultPrevented || disabled) return;

      onSelect?.(value);

      if (closeOnSelect ?? menu.closeOnSelect) tree?.events.emit('select');
    },
  });
  const dataProps = {
    'data-highlighted': active ? '' : undefined,
    'data-disabled': disabled ? '' : undefined,
    'data-value': value,
  };
  const content = (
    <>
      {icon && (
        <span className={dropdownItemIconClasses} aria-hidden='true'>
          {icon}
        </span>
      )}
      {children}
    </>
  );

  return href ? (
    <a
      ref={item.ref}
      {...itemProps}
      {...dataProps}
      href={disabled ? undefined : href}
      target={target}
      rel={rel}
      download={download}
    >
      {content}
    </a>
  ) : (
    <button
      ref={item.ref}
      {...itemProps}
      {...dataProps}
      type='button'
      disabled={disabled}
    >
      {content}
    </button>
  );
};

DropdownMenuItem.displayName = 'DropdownMenu.Item';
