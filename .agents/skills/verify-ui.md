# Verify UI changes

A screenshot of the changed screen is not verification. Exercise the control the way a visitor does.

## Steps

1. Use `astro dev --background` and open the smoke page.
2. Open the page that changed. Click, type, and follow the interaction the change touches.
3. Toggle light and dark. `ApplyColorMode` is the only writer of `.dark`.
4. Use a narrow viewport when layout or stacking changed. Check that nothing overflows horizontally.
5. If styles are missing only in `astro dev`, and a production build looks fine, read [layout-barrel-imports.md](../issues/gotchas/layout-barrel-imports.md) before chasing CSS.
6. Toaster changes: trigger a toast and confirm the notification region and dismiss button.
7. After a fix, run the same path again.
