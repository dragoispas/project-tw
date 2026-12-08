# Atoms

An atom is a primitive. It lives in `apps/web/src/atoms/<group>/<Name>/`. Steps for adding one are in [add-atom.md](../skills/add-atom.md).

## Groups

| Group | What it owns |
| --- | --- |
| `content` | Link, Text, Chip, Image, Price, ListItem, Timeline, Spinner, Ribbon |
| `inputs` | TextField, TextArea, Select, Switch |
| `structure` | Box, Stack, Grid, Section, Card, Headline, Spacer, Divider |

A new primitive joins the group that already owns that kind of thing. A new group is for a kind that fits none of these.

Something used once, inside one feature, stays next to that feature. It is not an atom.

## Folder

| File | Owns |
| --- | --- |
| `Name.tsx` | The component |
| `types.ts` | Props and the unions those props use |
| `styles.ts` | Class strings and the functions that pick them. Present when the atom has a class map |
| `styles.scss` | Animation or browser CSS that Tailwind classes cannot express. `styles.ts` imports it |
| `parts/` | Child components and helpers that belong to this atom. Re-exported from `parts/index.ts` |
| `index.ts` | Named re-exports of the component and its types |

A single small helper stays in the file that uses it. `parts/` is for a second component, or for logic another file in the folder imports.

## Compound parts

Parts are attached with `Object.assign`, which is what makes `Chip.Addon`, `Card.Header`, `Timeline.Item`, and `ListItem.Icon` the call site.

Each part is a component. It renders its own element, and it sets `displayName` to the compound name (`Chip.Addon`, `ListItem.Title`). The parent renders `children`. The caller places the parts.

Select is the exception. It reads `child.type` so it can collect `Select.Option` before the list is open. That logic is in the Select folder: [`parts/useSelect.ts`](../../../apps/web/src/atoms/inputs/Select/parts/useSelect.ts) and [`parts/navigation.ts`](../../../apps/web/src/atoms/inputs/Select/parts/navigation.ts). Behavior stays in the atom folder. There is no shared controller and no custom element.

## Host element

Structure primitives that choose their element take `as` and the props in [`polymorphic.ts`](../../../apps/web/src/atoms/structure/polymorphic.ts). `as` is `keyof HTMLElementTagNameMap`. The component renders that tag.

## Public API

Callers pass `className`. Props that style a region are a `className` on that part, or a named class string the types already expose, such as `lineClass` on `Timeline.Item`.

An icon is a Tabler component, or any SVG passed as `children`. There is no `name` string.

The group `index.ts` exports each component and its types by name. [`apps/web/src/atoms/index.ts`](../../../apps/web/src/atoms/index.ts) re-exports the three groups. Add a new atom to both.
