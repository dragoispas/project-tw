import { ChevronDownIcon } from "lucide-react";
import type React from "react";
import { tv, type VariantProps } from "tailwind-variants";
import { cn } from "cn";

export const nativeSelectVariants = tv({
  base: "border-input placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground dark:bg-input/30 dark:hover:bg-input/50 focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:aria-invalid:border-destructive/50 h-8 w-full min-w-0 appearance-none rounded-lg border bg-transparent py-1 pe-8 ps-2.5 text-sm transition-colors select-none focus-visible:ring-3 aria-invalid:ring-3 data-[size=sm]:h-7 data-[size=sm]:rounded-[min(var(--radius-md),10px)] data-[size=sm]:py-0.5 outline-none disabled:pointer-events-none disabled:cursor-not-allowed",
  defaultVariants: {
    size: "md",
  },
  variants: {
    // biome-ignore assist/source/useSortedKeys: size scale sm→lg
    size: {
      sm: "",
      md: "",
      /** shadcn/ui's name for `md`. */
      default: "",
      lg: "",
    },
  },
});

interface NativeSelectProps
  extends Omit<React.ComponentProps<"select">, "size">,
    VariantProps<typeof nativeSelectVariants> {
  /**
   * Whether the select is invalid.
   *
   * @default false
   */
  invalid?: boolean;
}

export const NativeSelect = (props: NativeSelectProps) => {
  const { size = "md", invalid, className, dir, ...rest } = props;

  return (
    <div
      className={cn(
        "cn-native-select-wrapper group/native-select relative w-fit has-[select:disabled]:opacity-50",
        className
      )}
      data-size={size === "md" ? "default" : size}
      data-slot="native-select-wrapper"
      // The chevron sits at the wrapper's end, so the wrapper takes the
      // direction too: on the `<select>` alone, `dir` would turn the text
      // around and leave the chevron on the page's side, over it.
      dir={dir}
    >
      <select
        aria-invalid={invalid}
        className={cn(nativeSelectVariants({ size }))}
        data-size={size === "md" ? "default" : size}
        data-slot="native-select"
        dir={dir}
        {...rest}
      />
      <ChevronDownIcon
        aria-hidden="true"
        className="text-muted-foreground top-1/2 end-2.5 size-4 -translate-y-1/2 pointer-events-none absolute select-none"
        data-slot="native-select-icon"
      />
    </div>
  );
};

export const NativeSelectOption = (props: React.ComponentProps<"option">) => {
  const { className, ...rest } = props;

  return (
    <option
      className={cn("bg-[Canvas] text-[CanvasText]", className)}
      data-slot="native-select-option"
      {...rest}
    />
  );
};

export const NativeSelectOptGroup = (
  props: React.ComponentProps<"optgroup">
) => {
  const { className, ...rest } = props;

  return (
    <optgroup
      className={cn("bg-[Canvas] text-[CanvasText]", className)}
      data-slot="native-select-optgroup"
      {...rest}
    />
  );
};