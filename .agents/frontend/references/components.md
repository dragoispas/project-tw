# Components

A component is a feature built from atoms. A language select and a theme toggle are that kind of feature: each one composes primitives into something a page can drop in. They are not primitives, and they are not a second copy of an atom.

## Where it lives

`apps/web/src/components/<Name>/`, imported through `@components/<Name>`.

Use the atom folder split when the feature is large enough to need it: `Name.tsx`, `types.ts`, `styles.ts` when several parts share a class map, `constants/` for shared values (`defaults.ts` for defaults, other files named for their scope, `index.ts` for re-exports), `parts/` for child pieces, `hooks/` for hooks another file imports, and `index.ts` for the named exports. A feature that is one component can be `Name.tsx` plus `index.ts`. One-off layout stays on the element.

Compound parts, when the feature has them, use `Object.assign` the same way atoms do. See [atoms.md](atoms.md).

The feature imports primitives from `@atoms`. It imports another feature through `@components/...`.

`apps/web/src/components/ui` is deprecated. Do not import it, extend it, or document what is inside it.

## What stays out

A primitive that other features will reuse is an atom. Follow [add-atom.md](../skills/add-atom.md).

A piece used only inside this feature stays in this feature's folder.
