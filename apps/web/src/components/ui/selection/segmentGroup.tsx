"use client";

import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import {
  type ComponentProps,
  type CSSProperties,
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { cn } from "cn";

type Orientation = "horizontal" | "vertical";

interface SegmentBox {
  height: number;
  left: number;
  top: number;
  width: number;
}

interface SegmentStore {
  box: SegmentBox;
  disabled: boolean;
  orientation: Orientation;
  value: string | null;
}

const SegmentContext = createContext<SegmentStore>({
  box: { height: 0, left: 0, top: 0, width: 0 },
  disabled: false,
  orientation: "horizontal",
  value: null,
});

const emptyBox: SegmentBox = { height: 0, left: 0, top: 0, width: 0 };

export const useSegmentGroup = () => useContext(SegmentContext);

interface SegmentGroupProps
  extends Omit<
    RadioGroup.Props<string>,
    "className" | "defaultValue" | "onValueChange" | "value"
  > {
  "aria-label"?: string;
  "aria-labelledby"?: string;
  children?: ReactNode;
  className?: string;
  defaultValue?: string;
  disabled?: boolean;
  onValueChange?: (details: { value: string | null }) => void;
  orientation?: Orientation;
  value?: string | null;
  variant?: "default" | "underline";
}

export const SegmentGroup = (props: SegmentGroupProps) => {
  const {
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledBy,
    children,
    className,
    defaultValue,
    disabled = false,
    onValueChange,
    orientation = "horizontal",
    ref,
    value,
    variant = "default",
    ...rest
  } = props;
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [uncontrolled, setUncontrolled] = useState<string | null>(
    defaultValue ?? null
  );
  const [box, setBox] = useState<SegmentBox>(emptyBox);
  const current = value === undefined ? uncontrolled : value;
  const commit = (next: string | null) => {
    if (value === undefined) {
      setUncontrolled(next);
    }
    onValueChange?.({ value: next });
  };
  const handleValueChange = (next: string | null) => {
    commit(next);
  };
  const setRef = (node: HTMLDivElement | null) => {
    rootRef.current = node;
    if (typeof ref === "function") {
      ref(node);
    } else if (ref) {
      ref.current = node;
    }
  };
  const measure = useCallback(() => {
    const root = rootRef.current;
    if (root === null) {
      return;
    }
    const selected =
      current === null
        ? null
        : root.querySelector<HTMLElement>(
            '[data-slot="segment-group-item"][data-checked]'
          );
    if (!selected) {
      setBox((prev) =>
        prev.width === 0 && prev.height === 0 ? prev : emptyBox
      );
      return;
    }
    const rootRect = root.getBoundingClientRect();
    const rect = selected.getBoundingClientRect();
    const next = {
      height: rect.height,
      left: rect.left - rootRect.left,
      top: rect.top - rootRect.top,
      width: rect.width,
    };
    setBox((prev) =>
      prev.top === next.top &&
      prev.left === next.left &&
      prev.width === next.width &&
      prev.height === next.height
        ? prev
        : next
    );
  }, [current]);

  useLayoutEffect(() => {
    measure();
  }, [measure]);

  useEffect(() => {
    const root = rootRef.current;
    if (root === null) {
      return;
    }
    const observer = new ResizeObserver(() => {
      measure();
    });
    observer.observe(root);
    return () => {
      observer.disconnect();
    };
  }, [measure]);

  return (
    <SegmentContext.Provider
      value={{ box, disabled, orientation, value: current }}
    >
      <RadioGroup
        // `name`, `form`, `required`, `readOnly`, `id`… reach Base UI's group;
        // the value, its handler and the ref below stay the wrapper's.
        {...rest}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        className={cn(
          "group/segment-group relative",
          "flex gap-2",
          "isolate",
          "data-[orientation=vertical]:flex-col",
          "data-[variant=underline]:gap-1 data-[variant=underline]:border-input",
          "data-[orientation=horizontal]:data-[variant=underline]:border-b",
          "data-[orientation=vertical]:data-[variant=underline]:border-l",
          className
        )}
        data-disabled={disabled || undefined}
        data-orientation={orientation}
        data-slot="segment-group"
        data-variant={variant}
        disabled={disabled}
        onValueChange={handleValueChange}
        ref={setRef}
        value={current ?? ""}
      >
        <SegmentGroupIndicator />
        {children}
      </RadioGroup>
    </SegmentContext.Provider>
  );
};

interface SegmentGroupItemProps
  extends Omit<Radio.Root.Props<string>, "className" | "value"> {
  children?: ReactNode;
  className?: string;
  disabled?: boolean;
  onClick?: ComponentProps<typeof Radio.Root>["onClick"];
  onMouseEnter?: ComponentProps<typeof Radio.Root>["onMouseEnter"];
  onMouseLeave?: ComponentProps<typeof Radio.Root>["onMouseLeave"];
  value: string;
}

export const SegmentGroupItem = (props: SegmentGroupItemProps) => {
  const { children, className, disabled, value, ...rest } = props;
  const store = useSegmentGroup();
  // The styling hook of the selected item, the same on every base.
  const checked = store.value === value;

  return (
    <Radio.Root
      {...rest}
      className={cn(
        "relative",
        "cursor-pointer",
        "data-[orientation=vertical]:w-full data-[orientation=vertical]:justify-start",
        "rounded-[inherit] border border-transparent",
        "outline-none focus-visible:border-primary focus-visible:ring-[3px] focus-visible:ring-ring/32",
        "data-disabled:pointer-events-none data-disabled:opacity-64",
        className
      )}
      data-checked={checked || undefined}
      data-orientation={store.orientation}
      data-slot="segment-group-item"
      disabled={disabled || store.disabled}
      value={value}
    >
      {children}
    </Radio.Root>
  );
};

export const SegmentGroupItemText = (props: {
  children?: ReactNode;
  className?: string;
}) => {
  const { className, children } = props;

  return (
    <span
      className={cn("relative z-1", className)}
      data-slot="segment-group-item-text"
    >
      {children}
    </span>
  );
};

export const SegmentGroupIndicator = (props: { className?: string }) => {
  const { className } = props;
  const { box, disabled, orientation } = useSegmentGroup();

  return (
    <span
      className={cn(
        "absolute top-(--top) left-(--left) z-0",
        "h-(--height) w-(--width)",
        "rounded-[inherit]",
        "bg-input",
        // A disabled group dims its items and this, not itself, so an item
        // isn't dimmed twice.
        "data-disabled:opacity-64",
        "transition-[width,height,left,top] duration-150 ease-out",
        "[transition-property:var(--transition-property,width,height,left,top)]",
        "group-data-[variant=underline]/segment-group:bg-primary",
        "data-[orientation=horizontal]:group-data-[variant=underline]/segment-group:top-[calc(var(--top)+var(--height)-1px)]",
        "data-[orientation=vertical]:group-data-[variant=underline]/segment-group:right-[calc(var(--left)+var(--width)-1px)]",
        "data-[orientation=vertical]:group-data-[variant=underline]/segment-group:-translate-x-px",
        "data-[orientation=horizontal]:group-data-[variant=underline]/segment-group:h-0.5",
        "data-[orientation=vertical]:group-data-[variant=underline]/segment-group:w-0.5",
        "motion-reduce:transition-none!",
        className
      )}
      data-disabled={disabled || undefined}
      data-orientation={orientation}
      data-slot="segment-group-indicator"
      style={
        {
          "--height": `${box.height}px`,
          "--left": `${box.left}px`,
          "--top": `${box.top}px`,
          "--width": `${box.width}px`,
        } as CSSProperties
      }
    />
  );
};