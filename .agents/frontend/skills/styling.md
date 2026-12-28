# Style a component

Token and color rules are in [styling.md](../references/styling.md). Follow them when adding or changing classes.

## Steps

1. Use the utilities [`app.css`](../../../apps/web/src/app.css) already defines. Text that should read as accent uses `text-primary`.
2. Keep `styles.ts` for a variant map or a class map shared by several parts. Put one-off layout on the element. Do not mix extracted constants with leftover inline Tailwind on the same component's own nodes. Merge the caller's `className` last, through `cn`.
3. Add `styles.scss` only for keyframes, staggered `nth-child` delays, or a browser default a utility cannot override. Import that file from `styles.ts`.
4. An icon import comes from `@tabler/icons-react`. The spinner stylesheet rotates the `IconLoader2` SVG.

## Check

`npm run typecheck -w web` passes. A class that is not in `app.css` is a missing token, not a new name to invent beside it.
