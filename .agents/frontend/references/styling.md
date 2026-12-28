# Styling

Tokens and the few rules that are easy to get wrong. Task steps are in [styling.md](../skills/styling.md).

## Theme

[`apps/web/src/app.css`](../../../apps/web/src/app.css) is the Tailwind entry. `@theme inline` maps the CSS variables onto utilities. Surfaces are named for the material they paint. Role tokens such as `foreground` and `primary` follow the surface they sit on.

`paper` is old paper, `#eaddca`, with ink `paper-foreground`. The page, settlement drawer, village HUD, map panel, dialogs, popovers, and auth form use it. `surface-paper` paints that fill and remaps the role tokens to paper ink.

`pine` is dark pine wood, `#2d2019`, with parchment `pine-foreground`. The sidebar and its flyout use it. `surface-pine` paints that fill and remaps the role tokens to pine ink. The flyout is portaled out of the sidebar, so it sets `surface-pine` itself.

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
| Paper surface    | `surface-paper`                          |
| Pine surface     | `surface-pine`                           |
| Photo scrim      | `bg-overlay text-overlay-foreground`     |

Inset shadows mix `var(--shadow)`. Each surface sets `--shadow` darker than its own fill. The shared content inset is `shadow-inset-panel`.

The page background tiles [`wood_fibre.png`](../../../apps/web/src/assets/textures/wood_fibre.png) at 8% opacity over the solid `paper` color. [`texture.css`](../../../apps/web/src/styles/texture.css) exposes the paintings as `bg-wood-fibre`, `bg-wood-planks`, and the other `bg-wood-*` variants. Both repeat over the element's own background color. To fade a painting without fading the content, put `texture` on the host with a `texture-wood-*` class, `texture-size-*`, and `texture-opacity-*`. `texture` creates the overlay. `texture-opacity-20` is 20%, and `texture-opacity-[0.2]` sets the opacity itself. `texture-size-*` sets the tile in rem (`texture-size-48` is the page size, and the default); `texture-size-[32rem]` sets a length. `texture-rotate-*` turns that overlay without turning the content. A number is degrees (`texture-rotate-90`); `texture-rotate-[-90deg]` sets an angle. The box uses `overflow-clip` so the turned layer stays inside it. TODO: see [texture-rotate.md](../issues/texture-rotate.md) for the rotation cleanup and findings. The simple iron frame is `frame-simple` plus a width class such as `frame-w-4` and the sides to draw: `frame-top`, `frame-right`, `frame-bottom`, `frame-left`, or `frame-all`. Side classes combine. The number on `frame-w-*` is the metal thickness in pixels, and `frame-w-[5px]` sets an exact length. The sidebar uses `frame-right` at 4px. The map panel and standard dialogs use `frame-all` at 4px. Popovers, fields, buttons, and ordinary cards stay flat.

Paper uses walnut ink, walnut `primary`, and steel borders. Pine uses parchment ink, light walnut `primary`, and a lighter steel border. `secondary`, `muted`, and `accent` are a step deeper than the surface they sit on. Status colors stay distinct from the browns: oxblood, forest green, ochre, and blue-gray. On paper they are dark enough to read as text. On pine they lighten so they still read as text.

`overlay` stays dark, with light `overlay-foreground`. Use that pair on a photo scrim.

`accent` is a stone surface, not a text color. Text that plays an accent role uses `primary`. [`tokens.ts`](../../../apps/web/src/atoms/content/tokens.ts) maps the `accent` text color to `text-primary`. Price and Link follow that map. Putting `text-accent` on copy makes the copy disappear.

Body text and controls use Source Serif 4 through `--font-sans`. `h1`–`h3` use Libre Baskerville through `--font-heading`. Both faces are self-hosted. `body` sets lining tabular figures, and `font-size-adjust: from-font` so the heading face and the serif fallbacks share Source Serif’s x-height.

`leading-tight` is the tight heading leading. There is no `leading-tighter` utility.

## Icons

Atoms import icons from `@tabler/icons-react`. A feature component does the same, so a check in a select and a check in a language select are the same drawing.

The spinner uses `IconLoader2`. [`styles.scss`](../../../apps/web/src/atoms/content/Spinner/styles.scss) rotates that icon clockwise. Replacing the icon keeps the rotation on the SVG.

## Files

Use one style home per component. Do not mix extracted class constants with leftover inline Tailwind on that component's own nodes.

Keep `styles.ts` when the file is a variant map (`size`, `variant`, `color`, or another prop that picks a complete class list) or a shared map used by several parts of a compound component, or by another atom. Button, Card, Dialog, DropdownMenu, FieldChrome, Sidebar, and `lib/floating` are that kind of map. Apply those classes with `cn`, and merge the caller's `className` last.

Put one-off layout on the element. A feature or shell component whose class strings are used once keeps those utilities in the JSX. ListItem, Timeline, Popover, Tooltip, ColorFade, TransitionCollapse, AuthPanel, AppSidebar, and SettlementScene do that.

A `className` passed into another component is the public override API. It is not a second style home for the caller.

A stylesheet is `styles.scss`, imported from `styles.ts`, and only when the rule cannot be a class: keyframes, `nth-child` delays, or a browser default such as the TextField autofill wash. See [textfield-autofill.md](../issues/textfield-autofill.md).
