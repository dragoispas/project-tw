# Atoms

An atom is a primitive. It lives in `apps/web/src/atoms/<group>/<Name>/`. Steps for adding one are in [add-atom.md](../skills/add-atom.md).

## Groups

| Group       | What it owns                                                        |
| ----------- | ------------------------------------------------------------------- |
| `content`   | Link, Text, Chip, Image, Price, ListItem, Timeline, Spinner, Ribbon |
| `controls`  | Button, IconButton, Dialog, Popover, Tooltip, DropdownMenu, Toast   |
| `inputs`    | TextField, TextArea, Select, Switch                                 |
| `structure` | Box, Stack, Grid, Section, Card, Headline, Spacer, Divider          |
| `utility`   | ButtonHost, FieldChrome, ColorFade, TransitionCollapse              |

A new primitive joins the group that already owns that kind of thing. A new group is for a kind that fits none of these.

Something used once, inside one feature, stays next to that feature. It is not an atom.

## Folder

| File          | Owns                                                                                                                                                  |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Name.tsx`    | The component                                                                                                                                         |
| `types.ts`    | Props and the unions those props use                                                                                                                  |
| `styles.ts`   | Variant maps and class maps shared by several parts. Present when the atom needs that map. A one-off class list used by one file stays on the element |
| `constants/`  | Shared values, named in constants case (`DIALOG_DEFAULTS`, `TOAST_CLOSE_LABEL`). Defaults live in `defaults.ts`. Other values live in a file named for their scope (`close.ts`, `delays.ts`). `index.ts` re-exports them |
| `styles.scss` | Animation or browser CSS that Tailwind classes cannot express. `styles.ts` imports it                                                                 |
| `parts/`      | Child components that belong to this atom. Re-exported from `parts/index.ts`                                                                          |
| `hooks/`      | Hooks another file in the atom imports. Re-exported from `hooks/index.ts`                                                                             |
| `index.ts`    | Named re-exports of the component and its types                                                                                                       |

A single small helper stays in the file that uses it. `parts/` is for a second component. A hook another file imports goes in `hooks/`. Shared values go in `constants/`.

## Compound parts

Parts are attached with `Object.assign`, which is what makes `Chip.Addon`, `Card.Header`, `Timeline.Item`, and `ListItem.Icon` the call site.

Each part is a component. It renders its own element, and it sets `displayName` to the compound name (`Chip.Addon`, `ListItem.Title`). The parent renders `children`. The caller places the parts.

Select is the exception. It reads `child.type` so it can collect `Select.Option` before the list is open. That logic is in [`Select.tsx`](../../../apps/web/src/atoms/inputs/Select/Select.tsx) and [`parts/useSelect.ts`](../../../apps/web/src/atoms/inputs/Select/parts/useSelect.ts). Behavior stays in the atom folder. There is no shared controller and no custom element. New hooks that another file imports go in `hooks/`.

## Overlays

Select's list, Popover, Tooltip, and DropdownMenu float. They are built on [`lib/floating`](../../../apps/web/src/lib/floating), a thin layer over `@floating-ui/react`.

| Piece                | What it does                                                                                                                                              |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `useFloatingRoot`    | Owns the open state and the trigger and panel elements. Its `context` goes to Floating UI's interaction hooks                                             |
| `useFloatingDismiss` | `useDismiss`, and marks the Escape it handles so a `<dialog>` around the panel stays open                                                                 |
| `FloatingTrigger`    | Makes its one child the trigger, merging the interaction props and the `ref`                                                                              |
| `FloatingPanel`      | Places the panel, keeps it on screen, portals it, runs the enter and exit transition, draws the optional arrow, and can wrap it in `FloatingFocusManager` |

Each atom picks its behavior from Floating UI hooks in its own `use<Name>` hook, combines them with `useInteractions`, and passes the result to the trigger and panel as `host`. Tooltip uses hover and focus. Popover uses click. DropdownMenu uses a `FloatingTree` with list navigation, typeahead, and safe-polygon hover. Select uses list navigation and typeahead.

Every `Content` part takes `side`, `align`, `sideOffset`, `alignOffset`, and `collisionPadding`. Popover and Tooltip also take `arrow`. The defaults are in each atom's `constants/`. `start` and `end` follow the text direction. A submenu's `right` side and its arrow keys do not mirror in RTL.

A trigger part takes one element that passes props and `ref` on, such as `Button`. It renders no wrapper.

A panel portals into the trigger's `<dialog>` when there is one, so it shares the dialog's top layer. Otherwise it portals into `body`.

The surface classes are in `lib/floating/styles.ts`. An atom adds its own padding and size. The positioner sets `--floating-available-height`, `--floating-available-width`, and `--floating-reference-width` for that.

Dialog is a native `<dialog>`. Popover's dialog presentation renders `Dialog`.

Open state is uncontrolled in Popover, Tooltip, and DropdownMenu: `defaultOpen` and `onOpenChange`. Dialog is controlled: `open` and `onOpenChange`.

## Toasts

[`Toast`](../../../apps/web/src/atoms/controls/Toast) wraps `sonner`. Mount [`Toaster`](../../../apps/web/src/atoms/controls/Toast/Toaster.tsx) once in [`App.tsx`](../../../apps/web/src/App.tsx). The default stack is `bottom-right`. Call `toast` from `@atoms`. `toast`, `toast.success`, `toast.error`, and the other typed helpers render the paper `Toast`. `toast.custom` renders caller JSX. A call can pass `position`, including `top-center`. Pages and features do not import `sonner`.

## Host element

Structure primitives that choose their element take `as` and the props in [`polymorphic.ts`](../../../apps/web/src/atoms/structure/polymorphic.ts). `as` is `keyof HTMLElementTagNameMap`. The component renders that tag through [`structureHost`](../../../apps/web/src/lib/structureHost.ts).

## Public API

Callers pass `className`. Props that style a region are a `className` on that part, or a named class string the types already expose, such as `lineClass` on `Timeline.Item`.

An icon is a Tabler component, or any SVG passed as `children`. There is no `name` string.

The group `index.ts` exports each component and its types by name. [`apps/web/src/atoms/index.ts`](../../../apps/web/src/atoms/index.ts) re-exports the five groups. Add a new atom to both.
