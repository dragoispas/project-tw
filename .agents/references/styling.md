# Styling

Task steps: [styling.md](../skills/styling.md).

`package/behaviors/GlobalStyles/GlobalStyles.astro` imports `package/styles/tailwind/base.css` and `package/styles/global.scss`. `base.css` is the Tailwind v4 entry (`@import 'tailwindcss'`, `@theme`, variants).

## Stylesheet files

| File              | Role                                                                      |
| ----------------- | ------------------------------------------------------------------------- |
| `base.css`        | Entry: imports, `@custom-variant`, `@theme`                               |
| `tokens.css`      | `:root` and `.dark` colors, type, `--header-height`, reveal timing, glass |
| `backgrounds.css` | `:root` and `.dark` aurora and particle colors                            |
| `utilities.css`   | `@utility` classes: `bg-page`, `btn`, `btn-primary`, and similar          |
| `glass.css`       | `.glass` frosted surface (`backdrop-filter`)                              |
| `reveal.css`      | `.reveal` start state and threshold markers                               |
| `scroll.css`      | `scrollbar-custom`                                                        |
| `global.scss`     | `scrollbar-gutter: stable` on `html`, theme-switch transition suppress    |

`html { scrollbar-gutter: stable; }` keeps the layout from shifting when a scrollbar appears.

## Theme

Colors are CSS variables in `tokens.css`, mapped in `@theme` as `--color-*` so Tailwind utilities work (`bg-primary`, `text-foreground-muted`).

Dark mode:

```css
@custom-variant dark (&:where(.dark, .dark *));
```

`package/behaviors/ApplyColorMode` toggles `.dark` on `<html>` from `localStorage`, falling back to `prefers-color-scheme`. The theme button writes `localStorage.theme` and dispatches `aw:apply-theme`. That script is the only writer of `.dark`. Pass `defaultTheme` to choose the initial mode.

The flip sets `data-theme-switching` on `<html>` so color transitions do not ease between themes. Hover transitions and the header's scroll fade stay. See [theme-switch-transitions.md](../issues/gotchas/theme-switch-transitions.md).

Fonts: Astro Fonts API in `astro.config.ts` exposes `--font-poppins`. `--font-sans` and `--font-heading` in `base.css` both point at it.

`<html>` carries `2xl:text-[18px]`. From that breakpoint the root font size is 18px instead of 16px, so every `rem` size grows with it. That step is intentional.

## Icons

Astro markup uses `astro-icon`: `<Icon name="tabler:home" />`. The `icon()` integration in `astro.config.ts` includes every Tabler icon. React islands use `@tabler/icons-react`. Spinner and toaster SVGs live in `package/icons`.

## Utilities worth knowing

| Class                                                 | Role                                                               |
| ----------------------------------------------------- | ------------------------------------------------------------------ |
| `bg-page`, `text-page`                                | Page background and text from the tokens                           |
| `bg-dark`                                             | Fixed dark surface (`#0b0c18`), not the `.dark` theme token        |
| `btn`, `btn-primary`, `btn-secondary`, `btn-tertiary` | Legacy button utilities. New controls use atom `Button` class maps |
| `glass`                                               | Shared frosted surface                                             |
| `reveal`                                              | CSS fade on scroll from the `md` breakpoint up, including glass    |

## Reveal

Timing tokens (`--reveal-duration`, `--reveal-ease`, `--reveal-distance`) live in `tokens.css`. The `fadeInUp` keyframes in `base.css` and the `.reveal` utility consume them. `Intersect` watches `.reveal` and staggers the fade. The fade runs from the `md` breakpoint up.

`InitialLoadingOverlay` is a fixed backdrop over an inert page. It leaves, with a short fade, once every gate in `gates` has finished. `signalLoadingGate(name)` completes a `signal:` gate. The layout uses `signal:intersect`.

## Header height

`--header-height: calc(4rem + 1px)` is the closed control height pages used for sticky offsets. The site header that pinned itself to this token is gone. Leave the token so existing `scroll-mt-(--header-height)` classes still resolve.
