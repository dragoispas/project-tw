# Styling

Tokens and the few rules that are easy to get wrong. Task steps are in [styling.md](../skills/styling.md).

## Theme

[`apps/web/src/app.css`](../../../apps/web/src/app.css) is the Tailwind entry. `@theme inline` maps the CSS variables onto utilities. `.dark` on an ancestor turns on `dark:` utilities.

Use the utilities this file defines:

| Role             | Utility                                  |
| ---------------- | ---------------------------------------- |
| Body text        | `text-foreground`                        |
| Secondary text   | `text-muted-foreground`                  |
| Primary action   | `bg-primary text-primary-foreground`     |
| Secondary action | `bg-secondary text-secondary-foreground` |
| Field border     | `border-input`                           |
| Focus ring       | `ring-ring`                              |
| Error            | `text-destructive`, `border-destructive` |
| Quiet surface    | `bg-muted`                               |
| Card surface     | `bg-card`                                |

The page background tiles [`wood_realistic.png`](../../../apps/web/src/assets/textures/wood_realistic.png) at 8% opacity over the solid parchment color. [`texture.css`](../../../apps/web/src/styles/texture.css) exposes that grain as `bg-wood-fibre` and the plank painting as `bg-wood-planks`. Both repeat over the element's own background color. `texture-size-*` sets the tile in rem (`texture-size-48` is the page size, and the default); `texture-size-[32rem]` sets a length. `texture-rotate-*` turns the painting layer without turning the content. A number is degrees (`texture-rotate-90`); `texture-rotate-[-90deg]` sets an angle. The box uses `overflow-clip` so the turned layer stays inside it. On a `::before`, that is `overflow-clip before:texture-rotate-90`. The simple iron frame is `frame-simple` plus a width class such as `frame-w-4` and the sides to draw: `frame-top`, `frame-right`, `frame-bottom`, `frame-left`, or `frame-all`. Side classes combine. The number on `frame-w-*` is the metal thickness in pixels, and `frame-w-[5px]` sets an exact length. The sidebar uses `frame-right` at 4px. The map panel and standard dialogs use `frame-all` at 4px. Popovers, fields, buttons, and ordinary cards stay flat.

The light theme is parchment, ink, and steel. `background` is warm paper, `card` and `popover` are a step lighter, and the sidebar is a step deeper. `foreground` is brown ink. `primary` is walnut, with parchment `primary-foreground`. `secondary`, `muted`, and `accent` are warm stone surfaces. Borders, inputs, and focus rings are steel gray. Status colors stay distinct from the browns: oxblood, forest green, ochre, and blue-gray, each with a darker foreground in the same hue.

`accent` is a light stone surface, not a text color. Text that plays an accent role uses `primary`. [`tokens.ts`](../../../apps/web/src/atoms/content/tokens.ts) maps the `accent` text color to `text-primary`. Price and Link follow that map. Putting `text-accent` on copy makes the copy disappear.

Body text and controls use Source Serif 4 through `--font-sans`. `h1`–`h3` use Libre Baskerville through `--font-heading`. Both faces are self-hosted. `body` sets lining tabular figures, and `font-size-adjust: from-font` so the heading face and the serif fallbacks share Source Serif’s x-height.

`leading-tight` is the tight heading leading. There is no `leading-tighter` utility.

## Icons

Atoms import icons from `@tabler/icons-react`. A feature component does the same, so a check in a select and a check in a language select are the same drawing.

The spinner uses `IconLoader`, `IconLoader2`, `IconLoader3`, and `IconLoader4`. [`styles.scss`](../../../apps/web/src/atoms/content/Spinner/styles.scss) animates those icons: eight `path` children fade in order for the first, the whole icon rotates for the second and fourth, and the two paths of the third rotate in opposite directions. The path order is the animation. Replacing an icon, or wrapping its paths, changes which part moves.

## Files

Class maps stay in `styles.ts` and are applied with `cn`. A stylesheet is `styles.scss`, imported from `styles.ts`, and only when the rule cannot be a class: keyframes, `nth-child` delays, or a browser default such as the TextField autofill wash. See [textfield-autofill.md](../issues/textfield-autofill.md).
