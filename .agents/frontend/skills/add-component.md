# Add a component

A component is a feature built from atoms. A language select and a theme toggle are the shape of this task: a page-level control that composes primitives, keeps its own state, and does not grow a new primitive unless the primitive is missing.

The folder rules are in [components.md](../references/components.md).

## Steps

1. Add `apps/web/src/components/<Name>/`.
2. Build the feature from `@atoms`. Reach for an existing atom before adding markup that copies one.
3. Keep props in `types.ts` and class strings in `styles.ts` once the feature is more than one file. Child pieces go in `parts/` and attach with `Object.assign` when callers compose them.
4. Export the component and its types by name from `index.ts`. Callers import `@components/<Name>`.
5. Icons come from `@tabler/icons-react`. Overlay position, when the feature opens a panel, uses `@floating-ui/react` the way Select does.

A primitive that other features will reuse is an atom. Follow [add-atom.md](add-atom.md) for that piece, then use it here.

## Check

- The feature does not import `apps/web/src/components/ui`.
- `npm run typecheck -w web` passes.
