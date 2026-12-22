import { cn } from 'cn';

import {
  errorMessageClasses,
  helperTextClasses,
  labelClasses,
  textFieldRootClasses,
} from '@atoms/inputs/TextField/styles';
import type { SwitchColor, SwitchSize } from './types';

interface SizeClasses {
  track: string;
  thumb: string;
  /** Thumb travel: track width minus thumb, minus the `p-0.5` on both sides. */
  travel: string;
}

const sizes: Record<SwitchSize, SizeClasses> = {
  sm: {
    track: 'h-5 w-9',
    thumb: 'size-4',
    travel:
      'group-has-[:checked]/switch:translate-x-4 rtl:group-has-[:checked]/switch:-translate-x-4',
  },
  md: {
    track: 'h-6 w-11',
    thumb: 'size-5',
    travel:
      'group-has-[:checked]/switch:translate-x-5 rtl:group-has-[:checked]/switch:-translate-x-5',
  },
  lg: {
    track: 'h-7 w-13',
    thumb: 'size-6',
    travel:
      'group-has-[:checked]/switch:translate-x-6 rtl:group-has-[:checked]/switch:-translate-x-6',
  },
};

const tracks: Record<SwitchColor, string> = {
  primary: 'bg-muted has-[:checked]:bg-primary',
  secondary: 'bg-muted has-[:checked]:bg-secondary',
  // `muted-foreground` is mid-grey. In dark that is light enough to swallow the light
  // thumb, so the checked dark track stops at 40%.
  tertiary:
    'bg-muted has-[:checked]:bg-muted-foreground dark:has-[:checked]:bg-foreground/40',
  custom: '',
};

// Icons in the thumb inherit this once the switch is checked. `custom` adds nothing.
const checkedThumbText: Record<SwitchColor, string> = {
  primary: 'group-has-[:checked]/switch:text-primary',
  secondary: 'group-has-[:checked]/switch:text-secondary',
  tertiary:
    'group-has-[:checked]/switch:text-muted-foreground dark:group-has-[:checked]/switch:text-muted',
  custom: '',
};

const uncheckedThumbText = 'text-muted-foreground dark:text-muted';

function thumbIconColor(color: SwitchColor): string {
  if (color === 'custom') {
    return '';
  }

  return cn(uncheckedThumbText, checkedThumbText[color]);
}

// The track is the group, so the thumb and glyphs follow the input without script.
// transition-[...] instead of `transition`: the default list includes backdrop-filter,
// which breaks backdrop-filter rendering in Chromium.
const track =
  'group/switch relative inline-flex shrink-0 items-center rounded-full p-0.5 align-middle transition-[background-color,box-shadow] ease-in duration-200 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring has-[:disabled]:opacity-50';

function trackRing(invalid: boolean): string {
  if (invalid) {
    return 'inset-ring inset-ring-destructive';
  }

  return 'inset-ring inset-ring-border has-[:checked]:inset-ring-transparent';
}

export function switchTrackClasses(
  color: SwitchColor,
  size: SwitchSize,
  invalid: boolean,
): string {
  return cn(track, sizes[size].track, tracks[color], trackRing(invalid));
}

// Stretched over the track and above the thumb, so the whole track is the hit area.
// An icon in the thumb cannot take the click. The label still targets the input.
export const switchInputClasses =
  'absolute inset-0 z-10 m-0 size-full cursor-pointer appearance-none rounded-[inherit] opacity-0 focus-visible:outline-none disabled:cursor-not-allowed';

export function switchThumbClasses(
  color: SwitchColor,
  size: SwitchSize,
): string {
  return cn(
    'pointer-events-none relative flex shrink-0 items-center justify-center rounded-full bg-background shadow-sm transition-transform duration-200 ease-in-out dark:bg-foreground',
    sizes[size].thumb,
    sizes[size].travel,
    thumbIconColor(color),
  );
}

// Stacked in the thumb. Visibility, not display:none, so an SVG sprite defined in a
// glyph still resolves for the other state.
const glyphFrame =
  'pointer-events-none absolute inset-0 flex items-center justify-center';

export const switchOffGlyphClasses = cn(
  glyphFrame,
  'group-has-[:checked]/switch:invisible',
);

export const switchOnGlyphClasses = cn(
  glyphFrame,
  'invisible group-has-[:checked]/switch:visible',
);

export const switchRootClasses = textFieldRootClasses;
export const switchLabelClasses = cn(labelClasses, 'cursor-pointer');
export const switchHelperTextClasses = helperTextClasses;
export const switchErrorMessageClasses = errorMessageClasses;
