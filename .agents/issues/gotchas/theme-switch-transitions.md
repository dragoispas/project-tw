# Theme switch eases color

## Symptom

Switching light and dark eases button labels, button fills, text fields, or the scrolled header bar. The page background, body text, and cards snap. The header bar should still fade in when the page scrolls.

## Rule

`.dark` on `<html>` changes token colors. Any transition on `color`, `background-color`, `border-color`, or `box-shadow` interpolates that change. Buttons, fields, links, chips, and the header bar use those transitions for hover and for the scroll fade.

`ApplyColorMode` is the only writer of `.dark`. For a flip it sets `data-theme-switching` on `<html>`, toggles the class, flushes layout (`offsetWidth`), then removes the attribute on the next frame. The flush commits the new colors while transitions are off, so removing the attribute does not replay them.

The theme button writes `localStorage.theme` and dispatches `aw:apply-theme`. It does not toggle `.dark` itself. `astro:after-swap` uses the same function, so a navigation that drops the class and puts it back does not ease persisted controls.

Do not remove `color` or `background-color` from those transition lists to “fix” the theme switch. Hover and the header scroll fade need them. Do not toggle `.dark` anywhere else.

`global.scss` turns transitions off under `data-theme-switching`, except autofill. An autofilled field keeps `background-color` on a `5000s` duration so Chromium’s yellow wash stays hidden. Zeroing that duration paints the wash. Leave both blocks matched.

## Where

`package/behaviors/ApplyColorMode/ApplyColorMode.astro`, `package/components/ToggleTheme/ToggleTheme.astro`, `package/styles/global.scss`, `package/atoms/inputs/TextField/styles.scss`.
