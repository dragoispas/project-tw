# Add an atom

Atoms are the primitives in `apps/web/src/atoms`. The folder rules are in [atoms.md](../references/atoms.md). Import them from `@atoms`.

## Steps

1. Pick the group. `content`, `controls`, `inputs`, `structure`, and `utility` are the groups that exist. Join the one that already owns this kind of primitive.
2. Add `apps/web/src/atoms/<group>/<Name>/` with `Name.tsx`, `types.ts`, and `index.ts`. Add `styles.ts` when there is a variant map or a class map shared by several parts. Put a one-off class list on the element. Add `styles.scss` only when [styling.md](../references/styling.md) calls for a stylesheet. Shared values go in `constants/`, named in constants case. Defaults live in `defaults.ts`. Other values live in a file named for their scope. `index.ts` re-exports them.
3. Put child components in `parts/`, set `displayName` to `Name.Part`, and re-export them from `parts/index.ts`. Attach them with `Object.assign`. A hook another file imports goes in `hooks/`.
4. Export the component and its types by name from the folder `index.ts` and from the group `index.ts`.

A structure primitive that chooses its host element takes `as` from [`polymorphic.ts`](../../../apps/web/src/atoms/structure/polymorphic.ts).

Behavior that the component needs, such as Select's keyboard handling, stays in `hooks/` or next to the component that uses it.

## Check

- The public import is `@atoms`, and the new names are on the group barrel.
- `className` merges through `cn`.
- Icons come from `@tabler/icons-react`.
- `npm run typecheck -w web` passes.
