import {
  textFieldBaseClasses,
  textFieldClasses,
} from '@atoms/inputs/TextField/styles';
import type { TextAreaVariant } from './types';

// A TextArea is a multiline TextField, so the variant/error styling is shared rather than
// duplicated. Autosized fields hide overflow; fixed-height fields scroll vertically.
const base = 'block resize-none';
const autosize =
  'field-sizing-content min-h-[calc(var(--textarea-rows)*1lh+1rem+2px)] overflow-hidden';
const fixedHeight = 'overflow-y-auto';

export function textAreaClasses(
  variant: TextAreaVariant,
  error: boolean,
  isAutosized: boolean,
): string {
  return `${textFieldClasses(variant, error)} ${base} ${isAutosized ? autosize : fixedHeight}`.trim();
}

export { textFieldBaseClasses as textAreaBaseClasses };
