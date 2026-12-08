import { cn } from 'cn';

/** Added to the shared floating surface. Tall menus scroll inside the viewport. */
export const dropdownContentClasses =
  'min-w-40 max-h-[min(24rem,var(--floating-available-height))] overflow-y-auto p-1';

export const dropdownItemClasses =
  'relative flex w-full cursor-pointer select-none items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none text-start data-[highlighted]:bg-primary/20 data-[highlighted]:text-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50';
export const dropdownItemIconClasses = 'size-4 shrink-0 pointer-events-none';
/** Lines text up with items that have an icon. */
export const dropdownInsetClasses = 'ps-8';
export const dropdownLabelClasses = 'px-2 py-1.5 text-sm font-semibold';
export const dropdownGroupClasses = 'flex flex-col';
export const dropdownSeparatorClasses = '-mx-1 my-1 h-px bg-border';
export const dropdownShortcutClasses =
  'ms-auto ps-5 text-xs tracking-widest text-muted-foreground';

/** The sub trigger carries `aria-expanded` while its submenu is open. */
export const dropdownSubTriggerClasses = cn(
  dropdownItemClasses,
  'aria-expanded:bg-primary/20 aria-expanded:text-foreground',
);
export const dropdownSubChevronClasses =
  'ms-auto size-4 shrink-0 rtl:rotate-180';
