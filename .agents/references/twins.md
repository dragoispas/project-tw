# Astro and React twins

A control that both runtimes render is one component. The view files differ. Props, classes, and behavior stay shared.

## Shared

| Shared   | File                             | Example                      |
| -------- | -------------------------------- | ---------------------------- |
| Props    | `types.ts`, as `*CommonProps`    | `ButtonCommonProps`          |
| Classes  | `styles.ts`                      | `buttonClasses`              |
| Behavior | `controller.ts` and `element.ts` | `TabsController`, `csv-tabs` |

`Button.astro` and `Button.tsx` only render. They import the same class functions and the same prop types.

Add a React file when a React island must render that control. Button, TextField, and Select do. Structure primitives stay Astro-only: Box, Stack, and Headline. A React file with no island to render does not belong.

A control with behavior keeps that behavior in the controller. Astro and React both render the custom element, as DropdownMenu does with `csv-dropdown-menu`. A second copy of that logic in a hook is a twin that will drift.

## Custom elements

Tabs, Table, Sidebar, and DropdownMenu are the pattern.

- Guard `typeof customElements === 'undefined'` before defining the tag.
- Define the tag once. Check `customElements.get` before `define`.
- Call `destroy()` from `disconnectedCallback`.
- Listen through an `AbortController`, and abort it in `destroy()`. Tabs and DropdownMenu do this.
- Keep an inline startup script inside a block. A top-level `const` collides when a second instance inlines the same script. The script in `Tabs.astro` is the pattern.

## Composites

Both runtimes build the public object with `Object.assign`:

```ts
export const Button = Object.assign(ButtonComponent, {
  Prefix: ButtonPrefix,
  Suffix: ButtonSuffix,
});
```

The call site is `Component.Part`. The caller does not pass slot name strings. `Button.astro` and `Table.astro` are the hosts.

## Slots

Slot rules live in [package/lib/csv-slot/README.md](../../package/lib/csv-slot/README.md). A host still has to follow them:

- A host that calls `Astro.slots.render()` or `readCsvSlots` renders `chrome` with `<CsvSlotChrome />`. See [csv-slot-chrome.md](../issues/gotchas/csv-slot-chrome.md).
- A host that wraps another host passes `names`, so the inner regions stay in `remainder`.
- A part that would sit where the HTML parser lifts a `<csv-slot>` out of a table uses `contents`. Table does this. The part carries its attributes on its own element.
- `set:html` receives HTML `readCsvSlots` already split. A string a caller passed as a prop stays text.
