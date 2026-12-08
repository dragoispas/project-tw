# Style a component

Token and color rules are in [styling.md](../references/styling.md). Follow them when adding or changing classes.

## Steps

1. Use the utilities [`app.css`](../../../apps/web/src/app.css) already defines. Text that should read as accent uses `text-primary`.
2. Put the class map in `styles.ts`. Merge the caller's `className` last, through `cn`.
3. Add `styles.scss` only for keyframes, staggered `nth-child` delays, or a browser default a utility cannot override. Import that file from `styles.ts`.
4. A `glass` variant sets the `glass` class and the `--glass-*` variables the neighboring atoms already set. It does not add a new glass stylesheet.
5. An icon import comes from `@tabler/icons-react`. The spinner stylesheet depends on the path order of the Tabler loader icons. Keep that order.

## Check

`npm run typecheck -w web` passes. A class that is not in `app.css` is a missing token, not a new name to invent beside it.
