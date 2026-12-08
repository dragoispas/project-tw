import { cn } from 'cn';
import { IconCheck } from '@tabler/icons-react';
import { useContext } from 'react';

import { Stack } from '@atoms/structure/Stack';
import {
  selectOptionCheckClasses,
  selectOptionClasses,
  selectOptionIconClasses,
} from '@atoms/inputs/Select/styles';
import type { SelectOptionProps } from '@atoms/inputs/Select/types';
import { optionId, SelectContext } from './useSelect';

export const SelectOption = ({
  value,
  disabled = false,
  icon,
  className,
  children,
  onClick,
  onPointerOver,
  ...rest
}: SelectOptionProps) => {
  const select = useContext(SelectContext);
  const selected = select?.value === value;

  return (
    <button
      {...rest}
      id={select ? optionId(select.listboxId, value) : undefined}
      type='button'
      role='option'
      tabIndex={-1}
      className={cn(selectOptionClasses, select?.optionClass, className)}
      data-value={value}
      data-highlighted={select?.highlighted === value ? '' : undefined}
      data-disabled={disabled ? '' : undefined}
      aria-disabled={disabled || undefined}
      aria-selected={selected}
      disabled={disabled}
      onClick={(event) => {
        onClick?.(event);

        if (!event.defaultPrevented && !disabled) {
          select?.pick(value);
        }
      }}
      onPointerOver={(event) => {
        onPointerOver?.(event);

        if (event.pointerType !== 'touch' && !disabled) {
          select?.highlight(value);
        }
      }}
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
      <span className='truncate'>{children}</span>
      <IconCheck
        className={cn(selectOptionCheckClasses, !selected && 'invisible')}
        aria-hidden='true'
      />
    </button>
  );
};

SelectOption.displayName = 'Select.Option';
