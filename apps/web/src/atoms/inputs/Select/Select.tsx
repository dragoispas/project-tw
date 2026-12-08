import { FloatingPortal } from '@floating-ui/react';
import { cn } from 'cn';
import { IconChevronDown } from '@tabler/icons-react';
import {
  Children,
  Fragment,
  isValidElement,
  useId,
  type ReactNode,
} from 'react';

import { Box } from '@atoms/structure/Box';
import { Stack } from '@atoms/structure/Stack';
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
  selectListboxClasses,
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
          text: nodeText(label).trim().toLocaleLowerCase(),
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
  onClick,
  children,
  ...rest
}: SelectProps) => {
  const generatedId = useId();
  const triggerId = id ?? generatedId;
  const listboxId = `${triggerId}-listbox`;
  const helperId = `${triggerId}-helper`;
  const errorId = `${triggerId}-error`;
  const describedBy =
    [helperText && helperId, error?.message && errorId]
      .filter(Boolean)
      .join(' ') || undefined;

  const options = collectOptions(children);
  const select = useSelect({
    options,
    listboxId,
    value,
    defaultValue,
    onValueChange,
    disabled,
    optionClass: classNames?.option,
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

      <div
        ref={select.rootRef}
        className={selectElementClasses}
        onKeyDown={select.onKeyDown}
      >
        <input
          type='hidden'
          name={name}
          value={select.value}
          disabled={disabled}
        />
        <button
          {...rest}
          ref={select.refs.setReference}
          id={triggerId}
          type='button'
          role='combobox'
          aria-haspopup='listbox'
          aria-expanded={select.open}
          aria-controls={listboxId}
          aria-activedescendant={select.activeDescendant}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          disabled={disabled}
          className={cn(
            selectTriggerClasses(variant, Boolean(error)),
            classNames?.trigger,
            className,
          )}
          onClick={(event) => {
            onClick?.(event);

            if (!event.defaultPrevented) {
              select.toggle();
            }
          }}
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
        {select.open && (
          <FloatingPortal>
            <div
              ref={select.refs.setFloating}
              style={select.floatingStyles}
              className={cn(selectPopupClasses, classNames?.content)}
              data-state='open'
            >
              <Box
                id={listboxId}
                role='listbox'
                tabIndex={-1}
                aria-labelledby={triggerId}
                className={selectListboxClasses}
              >
                <SelectContext.Provider value={select.context}>
                  {children}
                </SelectContext.Provider>
              </Box>
            </div>
          </FloatingPortal>
        )}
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
