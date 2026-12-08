# Text field autofill

[`TextField`](../../../apps/web/src/atoms/inputs/TextField/styles.ts) reserves the error line with `min-h-[1lh]` on `errorMessageClasses`. The line stays one line tall when there is no error, so the field does not jump when an error appears. Leave that height in place.

[`styles.scss`](../../../apps/web/src/atoms/inputs/TextField/styles.scss) restyles Chromium autofill. The browser paints an opaque wash that `background-color` cannot override, so the stylesheet delays that transition and covers the wash with an inset accent shadow. Invalid autofill uses the destructive color. A theme change has to leave the `background-color` delay in place, or the yellow or white wash comes back.

The same file sets `color-scheme` from `.dark` on `<html>` so native controls follow the page theme.
