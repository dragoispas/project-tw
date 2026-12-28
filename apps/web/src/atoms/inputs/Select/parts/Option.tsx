import { useListItem } from '@floating-ui/react';
import { IconCheck } from '@tabler/icons-react';
import { cn } from 'cn';
import type { MouseEvent } from 'react';

import { Stack } from '@atoms/structure/Stack';
import {
  selectOptionCheckClasses,
  selectOptionCheckHiddenClasses,
  selectOptionClasses,
  selectOptionIconClasses,
  selectOptionLabelClasses,
} from '@atoms/inputs/Select/styles';
import type { SelectOptionProps } from '@atoms/inputs/Select/types';
import { useSelectContext } from './context';

export const SelectOption = ({
  value,
  disabled = false,
  icon,
  className,
  children,
  onClick,
  ...rest
}: SelectOptionProps) => {
  const select = useSelectContext();
  const item = useListItem();
  const active = select.activeIndex === item.index;
  const selected = select.value === value;

  return (
    <button
      ref={item.ref}
      {...select.getItemProps({
        ...rest,
        active,
        selected,
        tabIndex: active ? 0 : -1,
        className: cn(selectOptionClasses, select.optionClass, className),
        'aria-disabled': disabled || undefined,
        onClick: (event: MouseEvent<HTMLButtonElement>) => {
          onClick?.(event);

          if (!event.defaultPrevented && !disabled) select.pick(item.index);
        },
      })}
      type='button'
      disabled={disabled}
      data-value={value}
      data-highlighted={active ? '' : undefined}
      data-disabled={disabled ? '' : undefined}
    >
      {icon && (
        <Stack
          as='span'
          direction='row'
          align='center'
          justify='center'
          className={selectOptionIconClasses}
          aria-hidden='true'
        >
          {icon}
        </Stack>
      )}
      <span className={selectOptionLabelClasses}>{children}</span>
      <IconCheck
        className={cn(
          selectOptionCheckClasses,
          !selected && selectOptionCheckHiddenClasses,
        )}
        aria-hidden='true'
      />
    </button>
  );
};

SelectOption.displayName = 'Select.Option';
