"use client";

import { Accordion as AccordionPrimitive } from "@base-ui/react/accordion";
import { ChevronDownIcon, ChevronUpIcon } from "lucide-react";
import { cn } from "cn";

const accordionRootClassName = cn(
  "cn-accordion group/accordion flex w-full flex-col"
);

export const Accordion = (props: AccordionPrimitive.Root.Props) => {
  const { className, ...rest } = props;

  return (
    <AccordionPrimitive.Root
      className={cn(accordionRootClassName, className)}
      data-slot="accordion"
      {...rest}
    />
  );
};

export const AccordionItem = (props: AccordionPrimitive.Item.Props) => {
  const { className, ...rest } = props;

  return (
    <AccordionPrimitive.Item
      className={cn("not-last:border-b [overflow-anchor:none]", className)}
      data-slot="accordion-item"
      {...rest}
    />
  );
};

export const AccordionTrigger = (props: AccordionPrimitive.Trigger.Props) => {
  const { className, children, ...rest } = props;

  return (
    <AccordionPrimitive.Header className="contents">
      <AccordionPrimitive.Trigger
        className={cn(
          "focus-visible:ring-ring/50 focus-visible:border-ring focus-visible:after:border-ring **:data-[slot=accordion-trigger-icon]:text-muted-foreground rounded-lg py-2.5 text-start text-sm font-medium hover:underline focus-visible:ring-3 **:data-[slot=accordion-trigger-icon]:ms-auto **:data-[slot=accordion-trigger-icon]:size-4 group/accordion-trigger relative flex w-full flex-1 items-start justify-between border border-transparent outline-none transition-all disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50",
          className
        )}
        data-slot="accordion-trigger"
        {...rest}
      >
        {children}
        <ChevronDownIcon
          aria-hidden="true"
          className="cn-accordion-trigger-icon pointer-events-none ms-auto shrink-0 group-aria-expanded/accordion-trigger:hidden"
          data-slot="accordion-trigger-icon"
        />
        <ChevronUpIcon
          aria-hidden="true"
          className="cn-accordion-trigger-icon pointer-events-none ms-auto hidden shrink-0 group-aria-expanded/accordion-trigger:inline"
          data-slot="accordion-trigger-icon"
        />
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  );
};

export const AccordionContent = (props: AccordionPrimitive.Panel.Props) => {
  const { className, children, ...rest } = props;

  return (
    <AccordionPrimitive.Panel
      className="data-open:animate-accordion-down data-closed:animate-accordion-up text-sm overflow-hidden"
      data-slot="accordion-content"
      {...rest}
    >
      <div
        className={cn(
          "pt-0 pb-2.5 h-(--accordion-panel-height) data-ending-style:h-0 data-starting-style:h-0",
          "[&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground",
          "[&_p:not(:last-child)]:mb-4",
          className
        )}
      >
        {children}
      </div>
    </AccordionPrimitive.Panel>
  );
};