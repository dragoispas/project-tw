# Change styles

Tailwind v4. Global CSS is imported from `package/behaviors/GlobalStyles/GlobalStyles.astro` (`base.css`, then `global.scss`). Token tables and file roles are in [styling.md](../references/styling.md).

## Colors

1. Set the variable on both `:root` and `.dark` in `package/styles/tailwind/tokens.css`.
2. If it should be a utility (`bg-*`, `text-*`), register `--color-yourcolor: var(--yourcolor)` in the `@theme` block of `base.css`.
3. Use `text-foreground-muted` for secondary copy and `bg-surface-muted` for a quiet fill. Status text uses `text-danger`, `text-success`, and `text-warning`.

Dark mode is the `.dark` class on `<html>`, not `prefers-color-scheme`. Utilities use the `dark:` variant.

Only `ApplyColorMode` may add or remove `.dark`. A direct `classList` toggle eases every color transition (buttons, fields, the scrolled header). See [theme-switch-transitions.md](../issues/gotchas/theme-switch-transitions.md).

## Fonts

1. Change the `fonts` entry in `astro.config.ts` (Astro Fonts API, currently Poppins).
2. Point `--font-sans` and `--font-heading` in `base.css` at the new `--font-*` variable.

`<html>` uses `2xl:text-[18px]`. That raises the root size from 16px to 18px, and every `rem` size grows with it. Leave the class in place when changing type.

## Glass

Shared frosted surface: class `glass` in `package/styles/tailwind/glass.css`. Fill, border, blur, and shadow tokens live in `tokens.css`.

## Reveal

- `class="reveal"`. Markers: `reveal-half`, `reveal-full`, `reveal-no-queue`. Quarter threshold is the default.
- The fade runs from the `md` breakpoint up. Below that, the element stays visible.
- `backdrop-filter` (including `.glass`) uses the same class.
- `InitialLoadingOverlay` covers the page until its gates finish, then fades out. The layout waits on `signal:intersect`, which `Intersect` signals after it stamps `no-intersect`, so the early CSS fade stays behind the overlay. Gates are `signal:<name>`, `script:<selector>`, and `event:<name>`.

## Header height

`--header-height` in `tokens.css` is `calc(4rem + 1px)`. It remains so `scroll-mt-(--header-height)` still resolves. There is no site header chrome to keep in lockstep.

## Component CSS

Prefer Tailwind on the component. When a component needs its own stylesheet, colocate `*.styles.scss` or a `styles.ts` class map. Do not add a second global entry.
