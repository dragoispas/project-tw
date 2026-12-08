import { useListItem, useMergeRefs } from '@floating-ui/react';
import { IconChevronRight } from '@tabler/icons-react';
import { cn } from 'cn';

import {
  dropdownInsetClasses,
  dropdownItemIconClasses,
  dropdownSubChevronClasses,
  dropdownSubTriggerClasses,
} from '@atoms/controls/DropdownMenu/styles';
import type { DropdownMenuSubTriggerProps } from '@atoms/controls/DropdownMenu/types';
import { useMenuContext, useMenuListContext } from './context';

/** An item of the parent menu, and the trigger of its submenu. */
export const DropdownMenuSubTrigger = ({
  disabled = false,
  inset = false,
  value,
  icon,
  className,
  children,
  ...rest
}: DropdownMenuSubTriggerProps) => {
  const parent = useMenuListContext();
  const sub = useMenuContext();
  const item = useListItem({ label: disabled ? null : undefined });
  const ref = useMergeRefs([item.ref, sub.setReference]);
  const active = parent.activeIndex === item.index;

  return (
    <button
      ref={ref}
      {...sub.getReferenceProps(
        parent.getItemProps({
          ...rest,
          role: 'menuitem',
          tabIndex: active ? 0 : -1,
          className: cn(
            dropdownSubTriggerClasses,
            inset && dropdownInsetClasses,
            className,
          ),
          'aria-disabled': disabled || undefined,
        }),
      )}
      data-highlighted={active ? '' : undefined}
      data-disabled={disabled ? '' : undefined}
      data-value={value}
      type='button'
      disabled={disabled}
    >
      {icon && (
        <span className={dropdownItemIconClasses} aria-hidden='true'>
          {icon}
        </span>
      )}
      {children}
      <IconChevronRight
        className={dropdownSubChevronClasses}
        aria-hidden='true'
      />
    </button>
  );
};

DropdownMenuSubTrigger.displayName = 'DropdownMenu.SubTrigger';
