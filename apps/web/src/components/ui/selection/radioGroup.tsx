"use client";

import { Radio as RadioPrimitive } from "@base-ui/react/radio";
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group";
import type React from "react";
import { cn } from "cn";
import { FieldLabel } from "@components/ui/inputs/field";

export const RadioGroup = (props: RadioGroupPrimitive.Props) => {
  const { className, ...rest } = props;

  return (
    <RadioGroupPrimitive
      className={cn("grid gap-2 w-full", className)}
      data-slot="radio-group"
      {...rest}
    />
  );
};

export const RadioGroupText = (
  props: React.ComponentProps<typeof FieldLabel>
) => {
  const { children, ...rest } = props;

  return (
    <FieldLabel data-slot="radio-group-item-text" {...rest}>
      {children}
    </FieldLabel>
  );
};

export const RadioGroupLabel = (
  props: React.ComponentProps<typeof FieldLabel>
) => {
  const { children, ...rest } = props;

  return (
    <FieldLabel data-slot="radio-group-label" {...rest}>
      {children}
    </FieldLabel>
  );
};

export const RadioGroupItem = (props: RadioPrimitive.Root.Props) => {
  const { className, ...rest } = props;

  return (
    <RadioPrimitive.Root
      className={cn(
        "border-input dark:bg-input/30 data-checked:bg-primary data-checked:text-primary-foreground dark:data-checked:bg-primary data-checked:border-primary aria-invalid:aria-checked:border-primary aria-invalid:border-destructive focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 dark:aria-invalid:border-destructive/50 flex size-4 rounded-full focus-visible:ring-3 aria-invalid:ring-3 group-has-[:focus-visible]/field-label:ring-0 group-has-[:focus-visible]/field-label:not-data-checked:border-input group-has-[:focus-visible]/field-label:data-checked:border-primary group/radio-group-item peer relative aspect-square shrink-0 border outline-none after:absolute after:-inset-x-3 after:-inset-y-2 data-disabled:cursor-not-allowed data-disabled:opacity-50",
        className
      )}
      data-slot="radio-group-item"
      {...rest}
    >
      <RadioPrimitive.Indicator
        className="flex size-4 items-center justify-center"
        data-slot="radio-group-indicator"
      >
        <span className="bg-primary-foreground absolute top-1/2 left-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full" />
      </RadioPrimitive.Indicator>
    </RadioPrimitive.Root>
  );
};