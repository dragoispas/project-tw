import {
  errorMessageClasses,
  helperTextClasses,
  labelClasses,
  textFieldBaseClasses,
  textFieldClasses,
  textFieldRootClasses,
} from '@atoms/inputs/TextField/styles';
import type { SelectVariant } from './types';

export function selectTriggerClasses(
  variant: SelectVariant,
  error: boolean,
): string {
  return `${textFieldBaseClasses} ${textFieldClasses(variant, error)} flex items-center justify-between gap-2 text-left cursor-pointer`;
}

export const selectRootClasses = textFieldRootClasses;
export const selectLabelClasses = labelClasses;
export const selectHelperTextClasses = helperTextClasses;
export const selectErrorMessageClasses = errorMessageClasses;
export const selectElementClasses = 'relative block w-full';
export const selectValueClasses = 'min-w-0 flex-1';
export const selectChevronClasses = 'size-5 shrink-0 text-muted-foreground';

/** Added to the shared floating surface. At least as wide as the trigger, and scrolls inside the viewport. */
export const selectPopupClasses =
  'min-w-(--floating-reference-width) max-h-[min(18rem,var(--floating-available-height))] overflow-y-auto p-1';

// Highlight (pointer or keyboard) and selection must read differently, and `accent` and
// `muted` are the same grey, so selection is the weight and the check, not a fill.
export const selectOptionClasses =
  'flex w-full cursor-pointer select-none items-center gap-2 rounded-md px-2 py-1.5 text-start text-sm outline-none data-highlighted:bg-accent data-highlighted:text-accent-foreground aria-selected:font-medium disabled:cursor-not-allowed disabled:opacity-50';
export const selectOptionIconClasses = 'size-4 shrink-0 [&_svg]:size-full';
export const selectOptionCheckClasses = 'ms-auto size-4 shrink-0';
export const selectOptionLabelClasses = 'truncate';
export const selectPlaceholderClasses = 'truncate text-muted-foreground';
export const selectOptionCheckHiddenClasses = 'invisible';
