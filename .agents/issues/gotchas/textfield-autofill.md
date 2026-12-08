# Text field autofill

## Symptom

After the browser autocomplete fills a field, the control turns an opaque yellow or white and the text goes black in dark mode.

## Rule

Chromium paints the autofill background with `!important`. Author `background-color` cannot override it. `package/atoms/inputs/TextField/styles.scss` delays `background-color` for `5000s`, then paints a faint accent with an inset shadow so the wash still composites with the ring. `-webkit-text-fill-color` and `color-scheme` keep the glyphs on the page theme. `.dark` on `<html>` switches `color-scheme` to dark.

Leave that block in place. TextArea uses the same stylesheet. `data-theme-switching` must not set that `background-color` duration to `0s`, or the yellow wash appears. See [theme-switch-transitions.md](theme-switch-transitions.md).

The error line under TextField, TextArea, and Select is always in the layout (`min-h-[1lh]`). Showing a message does not shift the field.

Selection color inside the field is still unfinished.

## Where

`package/atoms/inputs/TextField/styles.scss`, `errorMessageClasses` in `package/atoms/inputs/TextField/styles.ts`.
