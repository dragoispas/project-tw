"use client";

import { OTPInput, OTPInputContext } from "input-otp";
import { MinusIcon } from "lucide-react";
import type React from "react";
import { useContext, useState } from "react";
import { cn } from "cn";

export const InputOTP = (
  props: React.ComponentProps<typeof OTPInput> & {
    /** Classes for the container around the slots. */
    containerClassName?: string;
  }
) => {
  const {
    className,
    containerClassName,
    defaultValue,
    onChange,
    type = "text",
    value,
    ...rest
  } = props;
  const [uncontrolledValue, setUncontrolledValue] = useState(
    typeof defaultValue === "string" ? defaultValue : ""
  );

  return (
    <OTPInput
      {...rest}
      className={cn(
        "cn-input-otp-input disabled:cursor-not-allowed",
        className
      )}
      containerClassName={cn(
        "gap-2 flex w-fit items-center [direction:ltr] has-disabled:opacity-50",
        containerClassName
      )}
      data-slot="input-otp"
      onChange={(nextValue) => {
        if (value === undefined) {
          setUncontrolledValue(nextValue);
        }
        onChange?.(nextValue);
      }}
      spellCheck={false}
      type={type}
      value={value ?? uncontrolledValue}
    />
  );
};

export const InputOTPGroup = (props: React.ComponentProps<"div">) => {
  const { className, ...rest } = props;

  return (
    <div
      className={cn("has-aria-invalid:ring-destructive/20 dark:has-aria-invalid:ring-destructive/40 has-aria-invalid:border-destructive rounded-lg has-aria-invalid:ring-3 flex items-center", className)}
      data-slot="input-otp-group"
      {...rest}
    />
  );
};

export const InputOTPSlot = (
  props: React.ComponentProps<"div"> & {
    index: number;
  }
) => {
  const { index, className, ...rest } = props;
  const inputOTPContext = useContext(OTPInputContext);
  const { char, hasFakeCaret, isActive } = inputOTPContext?.slots[index] ?? {};

  return (
    <div
      className={cn(
        "dark:bg-input/30 border-input data-[active=true]:border-ring data-[active=true]:ring-ring/50 data-[active=true]:aria-invalid:ring-destructive/20 dark:data-[active=true]:aria-invalid:ring-destructive/40 aria-invalid:border-destructive data-[active=true]:aria-invalid:border-destructive size-8 border-y border-e text-sm transition-all outline-none first:rounded-s-lg first:border-s last:rounded-e-lg data-[active=true]:ring-3 relative flex items-center justify-center data-[active=true]:z-10",
        className
      )}
      data-active={isActive}
      data-slot="input-otp-slot"
      {...rest}
    >
      {char}
      {hasFakeCaret ? (
        <div className="cn-input-otp-caret pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="animate-caret-blink bg-foreground h-4 w-px duration-1000" />
        </div>
      ) : null}
    </div>
  );
};

export const InputOTPSeparator = (props: React.ComponentProps<"div">) => {
  const { className, ...rest } = props;

  return (
    // biome-ignore lint/a11y/useSemanticElements: the separator draws an icon, which an <hr> can't hold.
    <div
      className={cn("[&_svg:not([class*='size-'])]:size-4 flex items-center", className)}
      data-slot="input-otp-separator"
      role="separator"
      {...rest}
    >
      <MinusIcon aria-hidden="true" className="size-4" />
    </div>
  );
};