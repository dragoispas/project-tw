"use client";

import {
  DateInput as ArkDateInput,
  useDateInput as useArkDateInput,
  useDateInputContext as useArkDateInputContext,
} from "@ark-ui/react/date-input";
import { XIcon } from "lucide-react";
import type React from "react";
import { cn } from "cn";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
} from "@components/ui/inputs/inputGroup";

type DateInputSize = "sm" | "md" | "lg";

// The control's height for each size, on this base's InputGroup.
const inputGroupSizeClassName: Record<DateInputSize, string> = {
  lg: "h-9",
  md: "",
  sm: "h-7",
};

export const useDateInput: typeof useArkDateInput = (props) =>
  useArkDateInput({
    shouldForceLeadingZeros: true,
    ...props,
  });

export const useDateInputContext = useArkDateInputContext;

export const DateInputContext: typeof ArkDateInput.Context =
  ArkDateInput.Context;

interface DateInputLayoutProps {
  /**
   * The selection mode. Must match the machine option.
   *
   * @default "single"
   */
  selectionMode?: "single" | "range";
  /**
   * The separator to show between the date input fields in range mode.
   *
   * @default "-"
   */
  separator?: string | React.ReactNode;
  /**
   * Whether to show the clear button.
   *
   * @default false
   */
  showClear?: boolean;
  /**
   * The size of the control.
   *
   * @default "md"
   */
  size?: DateInputSize;
}

interface DateInputProps
  extends React.ComponentProps<typeof ArkDateInput.Root>,
    DateInputLayoutProps {}

interface DateInputControlProps {
  children: React.ReactNode;
  showClear: boolean;
  size?: DateInputSize;
}

const dateInputRootClassName = cn(
  "group/date-input",
  "flex w-full flex-col items-start gap-2"
);

export const DateInput = (props: DateInputProps) => {
  const {
    "aria-describedby": ariaDescribedBy,
    size = "md",
    showClear = false,
    selectionMode = "single",
    shouldForceLeadingZeros = true,
    separator = "-",
    required,
    className,
    children,
    ...rest
  } = props;

  return (
    <ArkDateInput.Root
      className={cn(dateInputRootClassName, className)}
      data-size={size}
      data-slot="date-input"
      required={required}
      selectionMode={selectionMode}
      shouldForceLeadingZeros={shouldForceLeadingZeros}
      {...rest}
    >
      {children}
      <DateInputFields
        aria-describedby={ariaDescribedBy}
        required={required}
        selectionMode={selectionMode}
        separator={separator}
        showClear={showClear}
        size={size}
      />
    </ArkDateInput.Root>
  );
};

export const DateInputRootProvider = (
  props: React.ComponentProps<typeof ArkDateInput.RootProvider> &
    DateInputLayoutProps
) => {
  const {
    "aria-describedby": ariaDescribedBy,
    size = "md",
    showClear = false,
    selectionMode = "single",
    separator = "-",
    className,
    children,
    ...rest
  } = props;

  return (
    <ArkDateInput.RootProvider
      className={cn(dateInputRootClassName, className)}
      data-size={size}
      data-slot="date-input"
      {...rest}
    >
      {children}
      <DateInputFields
        aria-describedby={ariaDescribedBy}
        selectionMode={selectionMode}
        separator={separator}
        showClear={showClear}
        size={size}
      />
    </ArkDateInput.RootProvider>
  );
};

export const DateInputLabel = (
  props: React.ComponentProps<typeof ArkDateInput.Label>
) => {
  const { className, ...rest } = props;

  return (
    <ArkDateInput.Label
      className={cn("font-medium text-sm", className)}
      data-slot="date-input-label"
      {...rest}
    />
  );
};

interface DateInputFieldsProps
  extends Required<Pick<DateInputLayoutProps, "showClear" | "selectionMode">>,
    Pick<DateInputLayoutProps, "separator" | "size">,
    Pick<React.ComponentProps<"div">, "aria-describedby"> {
  required?: boolean;
}

const DateInputFields = (props: DateInputFieldsProps) => {
  const {
    "aria-describedby": ariaDescribedBy,
    size = "md",
    showClear,
    separator = "-",
    selectionMode,
    required,
  } = props;

  return (
    <>
      <DateInputControl showClear={showClear} size={size}>
        {/* A hint or an error message describes the groups of segments,
            which screen readers announce; the root is a plain div. */}
        <DateInputSegmentGroup
          aria-describedby={ariaDescribedBy}
          index={0}
          required={required}
        />
        {selectionMode === "range" && (
          <>
            <span
              aria-hidden="true"
              className="pointer-events-none select-none text-muted-foreground [&_svg]:size-3 [&_svg]:shrink-0"
            >
              {separator}
            </span>
            <DateInputSegmentGroup
              aria-describedby={ariaDescribedBy}
              index={1}
              required={required}
            />
          </>
        )}
      </DateInputControl>
      <ArkDateInput.HiddenInput index={0} key="date-input-hidden-0" />
      {selectionMode === "range" && (
        <ArkDateInput.HiddenInput index={1} key="date-input-hidden-1" />
      )}
    </>
  );
};

const DateInputControl = (props: DateInputControlProps) => {
  const { size = "md", showClear, children } = props;

  const dateInput = useDateInputContext();
  const hasValue = dateInput.value.length > 0;

  const handleClear = () => {
    dateInput.clearValue();
    // The button goes away with the value: keep focus in the field
    // rather than dropping it to the page.
    dateInput.focus();
  };

  return (
    <ArkDateInput.Control asChild data-slot="date-input-control">
      <InputGroup
        className={cn(
          inputGroupSizeClassName[size],
          "px-3",
          "data-disabled:pointer-events-none data-disabled:opacity-64",
          "has-data-[slot=date-input-clear]:pe-0"
        )}
        data-size={size}
      >
        <div
          aria-invalid={dateInput.invalid || undefined}
          className={cn(
            "min-w-0",
            "flex flex-1 items-center gap-2",
            "text-base md:text-sm"
          )}
          data-slot="date-input-field"
        >
          {children}
        </div>
        {showClear && hasValue && !dateInput.disabled && (
          <InputGroupAddon align="inline-end">
            <InputGroupButton
              aria-label="Clear date"
              data-slot="date-input-clear"
              onClick={handleClear}
              size="icon-xs"
              variant="ghost"
            >
              <XIcon aria-hidden="true" />
            </InputGroupButton>
          </InputGroupAddon>
        )}
      </InputGroup>
    </ArkDateInput.Control>
  );
};

interface DateInputSegmentGroupProps
  extends React.ComponentProps<typeof ArkDateInput.SegmentGroup> {
  required?: boolean;
}

const DateInputSegmentGroup = (props: DateInputSegmentGroupProps) => {
  const { index = 0, required, className, ...rest } = props;

  return (
    <ArkDateInput.SegmentGroup
      className={cn("flex min-w-0 grow items-center gap-px", className)}
      data-slot="date-input-segment-group"
      index={index}
      {...rest}
    >
      <ArkDateInput.SegmentContext>
        {(segment) => (
          <DateInputSegment required={required} segment={segment} />
        )}
      </ArkDateInput.SegmentContext>
    </ArkDateInput.SegmentGroup>
  );
};

interface DateInputSegmentProps
  extends React.ComponentProps<typeof ArkDateInput.Segment> {
  required?: boolean;
}

const DateInputSegment = (props: DateInputSegmentProps) => {
  const { required, segment, className, ...rest } = props;

  return (
    <ArkDateInput.Segment
      // zag puts `required` only on the hidden input, which screen readers
      // never reach: each spin button says it is required itself.
      aria-required={required && segment.type !== "literal" ? true : undefined}
      className={cn(
        "tabular-nums",
        "rounded-sm border-0 shadow-none ring-0",
        "not-data-[type=literal]:px-0.5",
        "not-data-[type=literal]:focus:bg-primary not-data-[type=literal]:focus:text-primary-foreground",
        "data-[type=literal]:select-none data-[type=literal]:px-px data-[type=literal]:text-muted-foreground/64",
        "data-placeholder-shown:text-muted-foreground/64",
        "outline-none",
        "data-readonly:cursor-default",
        "group-aria-invalid/date-input:text-destructive group-data-invalid/date-input:text-destructive",
        "not-data-[type=literal]:focus:group-data-invalid/date-input:bg-destructive not-data-[type=literal]:focus:group-data-invalid/date-input:text-white",
        "dark:group-data-invalid/date-input:text-destructive-foreground dark:group-aria-invalid/date-input:text-destructive-foreground",
        "dark:not-data-[type=literal]:focus:group-data-invalid/date-input:bg-destructive-foreground dark:not-data-[type=literal]:focus:group-data-invalid/date-input:text-white",
        className
      )}
      data-slot="date-input-segment"
      segment={segment}
      {...rest}
    />
  );
};