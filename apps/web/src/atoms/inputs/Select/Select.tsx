import { FloatingList } from '@floating-ui/react';
import { cn } from 'cn';
import { IconChevronDown } from '@tabler/icons-react';
import {
  Children,
  Fragment,
  isValidElement,
  useId,
  type ReactNode,
} from 'react';

import { Stack } from '@atoms/structure/Stack';
import { FloatingPanel, FloatingTrigger } from '@lib/floating';
import { selectContentDefaults } from './defaults';
import {
  nodeText,
  SelectContext,
  SelectOption,
  useSelect,
  type SelectOptionEntry,
} from './parts';
import {
  selectChevronClasses,
  selectElementClasses,
  selectErrorMessageClasses,
  selectHelperTextClasses,
  selectLabelClasses,
  selectOptionIconClasses,
  selectPopupClasses,
  selectRootClasses,
  selectTriggerClasses,
  selectValueClasses,
} from './styles';
import type { SelectOptionProps, SelectProps } from './types';

/** Options are read from props, so the trigger can render the selected one before the list mounts. */
const collectOptions = (children: ReactNode): SelectOptionEntry[] =>
  Children.toArray(children).flatMap((child) => {
    if (!isValidElement(child)) {
      return [];
    }

    if (child.type === SelectOption) {
      const {
        value,
        disabled,
        icon,
        children: label,
      } = child.props as SelectOptionProps;

      return [
        {
          value,
          disabled: Boolean(disabled),
          icon,
          label,
          text: nodeText(label).trim(),
        },
      ];
    }

    if (child.type === Fragment) {
      return collectOptions((child.props as { children?: ReactNode }).children);
    }

    return [];
  });

const SelectRoot = ({
  variant = 'outline',
  label,
  helperText,
  error,
  placeholder,
  name,
  disabled = false,
  classNames,
  id,
  className,
  value,
  defaultValue,
  onValueChange,
  children,
  ...rest
}: SelectProps) => {
  const generatedId = useId();
  const triggerId = id ?? generatedId;
  const helperId = `${triggerId}-helper`;
  const errorId = `${triggerId}-error`;
  const describedBy =
    [helperText && helperId, error?.message && errorId]
      .filter(Boolean)
      .join(' ') || undefined;

  const options = collectOptions(children);
  const select = useSelect({
    options,
    value,
    defaultValue,
    onValueChange,
    disabled,
  });
  const selected = options.find((option) => option.value === select.value);

  return (
    <div className={cn(selectRootClasses, classNames?.root)}>
      {(label || helperText) && (
        <Stack>
          {label && (
            <label
              htmlFor={triggerId}
              className={cn(selectLabelClasses, classNames?.label)}
            >
              {label}
            </label>
          )}
          {helperText && (
            <p
              id={helperId}
              className={cn(selectHelperTextClasses, classNames?.helperText)}
            >
              {helperText}
            </p>
          )}
        </Stack>
      )}

      <div className={selectElementClasses}>
        <input
          type='hidden'
          name={name}
          value={select.value}
          disabled={disabled}
        />
        <FloatingTrigger host={select.host}>
          <button
            {...rest}
            id={triggerId}
            type='button'
            data-slot='select-trigger'
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            disabled={disabled}
            className={cn(
              selectTriggerClasses(variant, Boolean(error)),
              classNames?.trigger,
              className,
            )}
          >
            <Stack
              as='span'
              direction='row'
              align='center'
              gap='sm'
              className={cn(selectValueClasses, classNames?.value)}
            >
              {selected ? (
                <>
                  {selected.icon && (
                    <Stack
                      as='span'
                      direction='row'
                      align='center'
                      justify='center'
                      className={selectOptionIconClasses}
                      aria-hidden='true'
                    >
                      {selected.icon}
                    </Stack>
                  )}
                  <span className='truncate'>{selected.label}</span>
                </>
              ) : (
                <span className='truncate text-muted-foreground'>
                  {placeholder || '\u00A0'}
                </span>
              )}
            </Stack>
            <IconChevronDown
              className={cn(selectChevronClasses, classNames?.chevron)}
              aria-hidden='true'
            />
          </button>
        </FloatingTrigger>
        <FloatingPanel
          host={select.host}
          defaults={selectContentDefaults}
          focusManager={{ modal: false }}
          aria-labelledby={triggerId}
          className={cn(selectPopupClasses, classNames?.content)}
        >
          <FloatingList elementsRef={select.elementsRef}>
            <SelectContext.Provider
              value={{
                value: select.value,
                activeIndex: select.activeIndex,
                optionClass: classNames?.option,
                getItemProps: select.host.getItemProps,
                pick: select.pick,
              }}
            >
              {children}
            </SelectContext.Provider>
          </FloatingList>
        </FloatingPanel>
      </div>

      <p
        id={errorId}
        className={cn(selectErrorMessageClasses, classNames?.errorMessage)}
      >
        {error?.message}
      </p>
    </div>
  );
};

export const Select = Object.assign(SelectRoot, {
  Option: SelectOption,
});
