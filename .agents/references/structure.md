# Structure

Where a file belongs, and how a component folder is split. The directory map is in [architecture.md](architecture.md). Steps for a new atom are in [add-atom.md](../skills/add-atom.md).

## Where it lives

| Kind                         | Path                            |
| ---------------------------- | ------------------------------- |
| Primitive                    | `package/atoms/<group>/<Name>/` |
| Composite                    | `package/components/<Name>/`    |
| Used once inside one section | Next to that section            |

Groups are `content`, `controls`, `inputs`, `structure`, and `utility`. Match the group that already owns the same kind of primitive.

## Inside a component

A folder may nest. It earns the nesting when it owns one concept. A single small helper stays in the file that uses it.

| File            | Owns                                                                    |
| --------------- | ----------------------------------------------------------------------- |
| `types.ts`      | Shared props, including `*CommonProps`                                  |
| `styles.ts`     | Class maps                                                              |
| `controller.ts` | DOM behavior                                                            |
| `element.ts`    | The custom element that hosts the controller                            |
| `astro/`        | The Astro view and its parts                                            |
| `react/`        | The React view and its parts                                            |
| `tests/`        | Tests for this folder. See [testing/README.md](../../testing/README.md) |
| `index.ts`      | Named re-exports for this folder                                        |

Parts that belong to one component live in `astro/components/`. Button does this with `ButtonPrefix.astro` and `ButtonSuffix.astro`. The React twin keeps the matching parts beside `Button.tsx`. Table is Astro-only, so its parts all live under `astro/components/`.

A test never sits beside the file it tests. `astro/tests/` tests the Astro view, `react/tests/` tests the React view, and `tests/` at the component root tests the shared modules (`styles.ts`, and the case table both runtimes run). The same rule holds outside atoms: `package/lib/csv-slot/tests/` tests `projectCsvSlots.ts`.

The runtime `index.ts` assembles those parts with `Object.assign`, which is what makes `Button.Prefix` and `Table.Row` the call site.

Interactive logic stays beside the component, in `controller.ts` and `element.ts`. Tabs, Table, Sidebar, and DropdownMenu are the pattern. The view file renders.

## Barrels

Public entries use named exports. A component with both runtimes is exported as `NameAstro` and `NameReact`. Types use a separate `export type`.

Name them in the component `index.ts`, the group `index.ts` (`package/atoms/controls/index.ts` is the pattern), and [package/atoms/index.ts](../../package/atoms/index.ts). A star export on that path drops Astro components in the editor.

[package/index.ts](../../package/index.ts) still star-exports `./components`, `./backgrounds`, and `./behaviors`. Leave those lines alone unless the task is that barrel.

Pages and layouts import from `@atoms` and `@components`. A deep import is for a type that is not on the public export.
