# Review a change

Use this when asked to review, or when a non-trivial library change is ready to hand off. Copy, token, and one-line fixes skip it.

`npm run check` owns formatting and lint. Leave Prettier and ESLint findings out of the review.

Open this file, then only the reference the diff touches.

## Judgment

1. **Understandable.** The call site is a composite: `Button.Prefix`, `Table.Row`. Parts are assembled with `Object.assign`. The caller does not memorize slot names.
2. **Modular.** Extend a seam that already exists: `types.ts`, `styles.ts`, `controller.ts` with `element.ts`, or a `components/` folder for parts. Add a file when a second runtime, a second caller, or a second concept needs it.
3. **Speculative.** A file, prop, or branch needs a caller now. Leave a place for a later feature: a variant union, a part, or a controller method. Ship the seam, not the feature. When the only later path is a rewrite, say so and leave the code simple.
4. **Twins.** When Astro and React both exist, they share props, classes, and DOM behavior. A React file is for a control an island must render. A controller stays one implementation. See [twins.md](../references/twins.md).
5. **Usable.** An interactive control has keyboard behavior and an accessible name. Both color modes work. A field keeps its error line. Color comes from tokens. A visual change still follows [verify-ui.md](verify-ui.md).
6. **Performance.** Listeners are torn down, and a custom element is defined once. Slot HTML stays the HTML `readCsvSlots` already split. Memoization, virtualization, or an extra wrapper needs a cost someone measured.

## Report

Findings first. Each one names the file, the concern, why it will hurt later, and the smaller change that fixes it. Then a short note of what was checked and held.

Concern labels: Understandable, Modular, Speculative, Twins, Usable, Performance. Performance covers speed and safety.

Leave a speculative idea out unless the diff forced the question. A rewrite that is really a new feature stays out of the report.

```
## Review

### Findings
1. **Modular** — `package/atoms/controls/Button/react/Button.tsx` — what is wrong, why it will hurt, the smaller change.

### Clear
What was checked and held.
```

## Where to look

| The diff touches                       | Open                                                     |
| -------------------------------------- | -------------------------------------------------------- |
| Folders, barrels, where a file belongs | [structure.md](../references/structure.md)               |
| Astro and React, slots, controllers    | [twins.md](../references/twins.md)                       |
| Tokens, glass, type, reveal            | [styling.md](../references/styling.md)                   |
| A page, layout, or interaction         | [verify-ui.md](verify-ui.md)                             |
| Slot chrome and the other invariants   | the matching file in [issues/gotchas](../issues/gotchas) |

A new atom still follows [add-atom.md](add-atom.md). This file judges the result.
