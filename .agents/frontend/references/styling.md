# Styling

Tokens and the few rules that are easy to get wrong. Task steps are in [styling.md](../skills/styling.md).

## Theme

[`apps/web/src/app.css`](../../../apps/web/src/app.css) is the Tailwind entry. `@theme inline` maps the CSS variables onto utilities. `.dark` on an ancestor turns on `dark:` utilities.

Use the utilities this file defines:

| Role | Utility |
| --- | --- |
| Body text | `text-foreground` |
| Secondary text | `text-muted-foreground` |
| Primary action | `bg-primary text-primary-foreground` |
| Secondary action | `bg-secondary text-secondary-foreground` |
| Field border | `border-input` |
| Focus ring | `ring-ring` |
| Error | `text-destructive`, `border-destructive` |
| Quiet surface | `bg-muted` |
| Card surface | `bg-card` |

`accent` is a near-white surface in this theme. Text that plays an accent role uses `primary`. [`tokens.ts`](../../../apps/web/src/atoms/content/tokens.ts) maps the `accent` text color to `text-primary`. Price and Link follow that map. Putting `text-accent` on copy makes the copy disappear.

`leading-tight` is the tight heading leading. There is no `leading-tighter` utility.

## Glass

Chip, Ribbon, Card, and Switch accept a `glass` color or variant. The class name is `glass`, and the atoms set `--glass-*` variables on top of it. `app.css` does not define a glass system. Leave the class and those variables as the atoms use them. Do not add a new glass implementation while styling an atom.

## Icons

Atoms import icons from `@tabler/icons-react`. A feature component does the same, so a check in a select and a check in a language select are the same drawing.

The spinner uses `IconLoader`, `IconLoader2`, `IconLoader3`, and `IconLoader4`. [`styles.scss`](../../../apps/web/src/atoms/content/Spinner/styles.scss) animates those icons: eight `path` children fade in order for the first, the whole icon rotates for the second and fourth, and the two paths of the third rotate in opposite directions. The path order is the animation. Replacing an icon, or wrapping its paths, changes which part moves.

## Files

Class maps stay in `styles.ts` and are applied with `cn`. A stylesheet is `styles.scss`, imported from `styles.ts`, and only when the rule cannot be a class: keyframes, `nth-child` delays, or a browser default such as the TextField autofill wash. See [textfield-autofill.md](../issues/textfield-autofill.md).
