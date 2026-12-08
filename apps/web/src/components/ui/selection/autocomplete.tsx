"use client";

import {
  Combobox as ArkCombobox,
  type ComboboxList as ArkComboboxList,
  useCombobox as useArkCombobox,
  useComboboxContext as useArkComboboxContext,
} from "@ark-ui/react/combobox";
import { Portal } from "@ark-ui/react/portal";
import { CheckIcon, ChevronsUpDownIcon, XIcon } from "lucide-react";
import type React from "react";
import { cn } from "cn";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@components/ui/inputs/inputGroup";
import { Separator } from "@components/ui/layout/separator";

// Built on Ark's combobox, styled as the Combobox component is: this base's
// Combobox has another API, and the autocomplete installs without replacing it.

export const useAutocomplete = useArkCombobox;
export const useAutocompleteContext = useArkComboboxContext;
export const AutocompleteContext: typeof ArkCombobox.Context =
  ArkCombobox.Context;

export const AutocompleteRootProvider: ArkCombobox.RootProviderComponent = (
  props
) => {
  const { lazyMount = true, unmountOnExit = true, ...rest } = props;

  return (
    <ArkCombobox.RootProvider
      data-slot="autocomplete"
      lazyMount={lazyMount}
      unmountOnExit={unmountOnExit}
      {...rest}
    />
  );
};

export const Autocomplete: ArkCombobox.RootComponent = (props) => {
  const {
    openOnClick = true,
    lazyMount = true,
    unmountOnExit = true,
    ...rest
  } = props;

  return (
    <ArkCombobox.Root
      allowCustomValue
      data-slot="autocomplete"
      inputBehavior="autocomplete"
      lazyMount={lazyMount}
      openOnClick={openOnClick}
      unmountOnExit={unmountOnExit}
      {...rest}
    />
  );
};

export const AutocompleteControl = (
  props: React.ComponentProps<typeof ArkCombobox.Control>
) => {
  const { className, ...rest } = props;

  return (
    <ArkCombobox.Control
      className={cn(
        "group/combobox-control",
        "relative flex flex-wrap items-center gap-1",
        className
      )}
      data-slot="autocomplete-control"
      {...rest}
    />
  );
};

type AutocompleteInputSize = "sm" | "md" | "lg";

// The control's height for each size, on this base's InputGroup.
const inputGroupSizeClassName: Record<AutocompleteInputSize, string> = {
  lg: "h-9",
  md: "",
  sm: "h-7",
};

interface AutocompleteInputProps
  extends Omit<React.ComponentProps<typeof ArkCombobox.Input>, "size"> {
  /**
   * Whether the control is disabled.
   *
   * @default false
   */
  disabled?: boolean;
  /**
   * Whether to show the clear button.
   *
   * @default false
   */
  showClear?: boolean;
  /**
   * Whether to show the trigger button.
   *
   * @default false
   */
  showTrigger?: boolean;
  /**
   * The size of the input.
   *
   * @default "md"
   */
  size?: AutocompleteInputSize;
}

export const AutocompleteInput = (props: AutocompleteInputProps) => {
  const {
    size = "md",
    showTrigger = false,
    showClear = false,
    className,
    children,
    ...rest
  } = props;

  const { inputValue } = useArkComboboxContext();

  // The field fills the control: Ark UI positions and sizes the popup against
  // the control, so the two keep the same width.
  return (
    <AutocompleteControl data-size={size}>
      <InputGroup
        className={cn(
          inputGroupSizeClassName[size],
          "cn-combobox-input",
          className
        )}
        data-size={size}
      >
        {children}
        <ArkCombobox.Input asChild>
          <InputGroupInput data-slot="autocomplete-input" {...rest} />
        </ArkCombobox.Input>
        <InputGroupAddon align="inline-end">
          {showTrigger ? (
            <ArkCombobox.Trigger asChild data-slot="combobox-trigger">
              <InputGroupButton
                className="[&_svg:not([class*='size-'])]:size-4 group-has-data-[slot=combobox-clear]/input-group:hidden data-pressed:bg-transparent"
                size="icon-xs"
                variant="ghost"
              >
                <ChevronsUpDownIcon
                  aria-hidden="true"
                  className="text-muted-foreground size-4 pointer-events-none"
                />
              </InputGroupButton>
            </ArkCombobox.Trigger>
          ) : null}
          {showClear && inputValue ? (
            <ArkCombobox.ClearTrigger asChild data-slot="combobox-clear">
              <InputGroupButton
                aria-label="Clear"
                size="icon-xs"
                variant="ghost"
              >
                <XIcon aria-hidden="true" />
              </InputGroupButton>
            </ArkCombobox.ClearTrigger>
          ) : null}
        </InputGroupAddon>
      </InputGroup>
    </AutocompleteControl>
  );
};

export const AutocompleteTrigger = (
  props: React.ComponentProps<typeof ArkCombobox.Trigger>
) => {
  const { className, children, ...rest } = props;

  return (
    <ArkCombobox.Trigger
      className={cn("[&_svg:not([class*='size-'])]:size-4", className)}
      data-slot="autocomplete-trigger"
      {...rest}
    >
      {children}
      <ChevronsUpDownIcon
        aria-hidden="true"
        className="text-muted-foreground size-4 pointer-events-none"
      />
    </ArkCombobox.Trigger>
  );
};

export const AutocompleteClear = (
  props: React.ComponentProps<typeof ArkCombobox.ClearTrigger>
) => <ArkCombobox.ClearTrigger data-slot="autocomplete-clear" {...props} />;

export const AutocompleteContent = (
  props: React.ComponentProps<typeof ArkCombobox.Content>
) => {
  const { className, children, ...rest } = props;

  return (
    <Portal>
      <ArkCombobox.Positioner
        className="isolate z-50"
        data-slot="autocomplete-positioner"
      >
        <ArkCombobox.Content
          className={cn(
            "bg-popover text-popover-foreground data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 ring-foreground/10 *:data-[slot=input-group]:bg-input/30 *:data-[slot=input-group]:border-input/30 overflow-hidden rounded-lg shadow-md ring-1 duration-100 *:data-[slot=input-group]:m-1 *:data-[slot=input-group]:mb-0 *:data-[slot=input-group]:h-8 *:data-[slot=input-group]:shadow-none data-[side=inline-start]:slide-in-from-end-2 data-[side=inline-end]:slide-in-from-start-2 cn-menu-target cn-menu-translucent group/combobox-content relative max-h-(--available-height) w-(--reference-width) min-w-(--reference-width) max-w-(--available-width) origin-(--transform-origin) data-[chips=true]:min-w-(--reference-width)",
            className
          )}
          data-slot="autocomplete-content"
          {...rest}
        >
          {children}
        </ArkCombobox.Content>
      </ArkCombobox.Positioner>
    </Portal>
  );
};

interface AutocompleteGroupProps
  extends React.ComponentProps<typeof ArkCombobox.ItemGroup> {
  /**
   * The heading of the group
   */
  heading?: string | React.ReactNode;
}

export const AutocompleteGroup = (props: AutocompleteGroupProps) => {
  const { heading, children, ...rest } = props;

  return (
    <ArkCombobox.ItemGroup data-slot="autocomplete-group" {...rest}>
      {!!heading && <AutocompleteGroupLabel>{heading}</AutocompleteGroupLabel>}

      {children}
    </ArkCombobox.ItemGroup>
  );
};

export const AutocompleteGroupLabel = (
  props: React.ComponentProps<typeof ArkCombobox.ItemGroupLabel>
) => {
  const { className, ...rest } = props;

  return (
    <ArkCombobox.ItemGroupLabel
      className={cn("text-muted-foreground px-2 py-1.5 text-xs", className)}
      data-slot="autocomplete-group-label"
      {...rest}
    />
  );
};

interface AutocompleteItemProps
  extends React.ComponentProps<typeof ArkCombobox.Item> {
  /**
   * Shows the selected item's check at the row's end, with room kept for it.
   *
   * @default true
   */
  showIndicator?: boolean;
}

export const AutocompleteItem = (props: AutocompleteItemProps) => {
  const { showIndicator = true, className, children, ...rest } = props;

  return (
    <ArkCombobox.Item
      className={cn(
        "data-highlighted:bg-accent data-highlighted:text-accent-foreground not-data-[variant=destructive]:data-highlighted:**:text-accent-foreground gap-2 rounded-md py-1 pe-8 ps-1.5 text-sm [&_svg:not([class*='size-'])]:size-4 relative flex w-full cursor-default select-none items-center outline-hidden data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
        showIndicator ? "pe-8" : "pe-2",
        className
      )}
      data-slot="autocomplete-item"
      persistFocus
      {...rest}
    >
      {children}

      {showIndicator ? (
        <span className="pointer-events-none absolute end-2 flex size-4 items-center justify-center">
          <ArkCombobox.ItemIndicator data-slot="autocomplete-item-indicator">
            <CheckIcon
              aria-hidden="true"
              className="cn-combobox-item-indicator-icon pointer-events-none"
            />
          </ArkCombobox.ItemIndicator>
        </span>
      ) : null}
    </ArkCombobox.Item>
  );
};

export const AutocompleteEmpty = (
  props: React.ComponentProps<typeof ArkCombobox.Empty>
) => {
  const { className, children, ...rest } = props;

  return (
    <ArkCombobox.Empty
      className={cn("text-muted-foreground hidden w-full justify-center py-2 text-center text-sm group-data-empty/combobox-content:flex", className)}
      data-slot="autocomplete-empty"
      {...rest}
    >
      {children || "No results found."}
    </ArkCombobox.Empty>
  );
};

const AutocompleteListBase = (
  props: React.ComponentProps<typeof ArkComboboxList>
) => {
  const { className, ...rest } = props;

  return (
    <ArkCombobox.List
      className={cn(
        "no-scrollbar max-h-[min(calc(--spacing(72)---spacing(9)),calc(var(--available-height)---spacing(9)))] scroll-py-1 p-1 data-empty:p-0 overflow-y-auto overscroll-contain",
        className
      )}
      {...rest}
    />
  );
};

export const AutocompleteList = (
  props: React.ComponentProps<typeof ArkComboboxList>
) => <AutocompleteListBase data-slot="autocomplete-list" {...props} />;

export const AutocompleteCollection = (
  props: React.ComponentProps<typeof ArkComboboxList>
) => <AutocompleteListBase data-slot="autocomplete-collection" {...props} />;

export const AutocompleteSeparator = (
  props: React.ComponentProps<typeof Separator>
) => <Separator data-slot="autocomplete-separator" {...props} />;