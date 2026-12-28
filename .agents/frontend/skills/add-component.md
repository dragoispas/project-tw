# Add a component

A component is a feature built from atoms. A language select and a theme toggle are the shape of this task: a page-level control that composes primitives, keeps its own state, and does not grow a new primitive unless the primitive is missing.

The folder rules are in [components.md](../references/components.md).

## Steps

1. Add `apps/web/src/components/<Name>/`.
2. Build the feature from `@atoms`. Reach for an existing atom before adding markup that copies one.
3. Keep props in `types.ts`. Put one-off layout on the element. Add `styles.ts` only when several parts share a class map. Shared values go in `constants/`, named in constants case. Defaults live in `defaults.ts`. Other values live in a file named for their scope. `index.ts` re-exports them. Child pieces go in `parts/` and attach with `Object.assign` when callers compose them. A hook another file imports goes in `hooks/`.
4. Export the component and its types by name from `index.ts`. Callers import `@components/<Name>`.
5. Icons come from `@tabler/icons-react`. A feature that opens a panel uses Popover, Tooltip, or DropdownMenu. A new kind of overlay is built on `@lib/floating` the way those atoms are.

A primitive that other features will reuse is an atom. Follow [add-atom.md](add-atom.md) for that piece, then use it here.

## Check

- The feature does not import `apps/web/src/components/ui`.
- `npm run typecheck -w web` passes.
