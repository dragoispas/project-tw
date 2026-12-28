# History

Shipped frontend decisions get a short entry here: what changed, and why. An entry moves to a file beside this one only while the code still has to obey it. [textfield-autofill.md](textfield-autofill.md) is that kind of constraint.

## Paper and pine surfaces

The app uses named surfaces instead of a light or dark theme. `paper` is the reading surface. `pine` is the sidebar. Each surface remaps the role tokens so nested controls keep the matching ink.

## Glass variant removed

Button, Chip, Ribbon, Card, Switch, and Dialog no longer offer a `glass` color or variant. The atoms applied a `glass` class and `--glass-*` variables, and no stylesheet defined that class, so the variant painted nothing. Callers use the remaining colors and `custom`.

## Spinner variants removed

Spinner no longer takes a `variant`. It always draws `IconLoader2` and rotates that icon. The earlier loaders faded eight spokes, turned two arcs in opposite directions, or used a slower full rotation.

## Constants live in `constants/`

Shared values sit in a `constants/` folder and use constants-case names. Defaults live in `constants/defaults.ts`. Other values live in a file named for their scope. `index.ts` only re-exports them.

## Class maps and one-off layout

`styles.ts` holds variant maps and class maps shared by several parts. One-off layout sits on the element. A component does not mix extracted constants with leftover inline Tailwind on its own nodes. AuthPanel, AppSidebar, and SettlementScene keep their utilities in the JSX. Popover, Tooltip, ColorFade, and TransitionCollapse do the same.
