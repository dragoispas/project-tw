# Add an atom

Atoms are the primitive UI in `package/atoms`. Import them from `@atoms`.

## Groups

| Group       | Role                                                                                  | Typical runtime                         |
| ----------- | ------------------------------------------------------------------------------------- | --------------------------------------- |
| `content`   | Link, Text, Chip, Image, Price, ListItem, Timeline, Spinner, Ribbon                   | Astro, React when used inside an island |
| `controls`  | Button, IconButton, DropdownMenu                                                      | Both                                    |
| `inputs`    | TextField, TextArea, Select                                                           | Both                                    |
| `structure` | Box, Stack, Grid, Section, Card, Headline, Spacer, Divider                            | Astro                                   |
| `utility`   | VisuallyHidden, ColorFade, TransitionCollapse, SlotPassthrough, InitialLoadingOverlay | Astro or React                          |

Match the group that already owns the same kind of primitive. Composites such as Hero live in `package/components`.

## Steps

1. Add `package/atoms/<group>/<Name>/`.
2. Put shared props in `types.ts` and class maps in `styles.ts` (CVA or plain class functions, same as the neighbors).
3. Add an Astro implementation when the primitive is rendered from Astro. Add a React implementation when a React island must render the same control (`Button`, `TextField`, `Select`).
4. Re-export from the folder `index.ts`. Controls and inputs that have both twins export `NameAstro` and `NameReact`.
5. Re-export from the group `index.ts` (`package/atoms/<group>/index.ts`). Add the same names to `package/atoms/index.ts`. A component with both runtimes is exported there as `NameAstro` and `NameReact`. Do not use `export *` for that entry. The editor drops Astro components that only arrive through a star export.

## Slot hosts

If the Astro file calls `Astro.slots.render()` or `readCsvSlots`, render `chrome` with `<CsvSlotChrome />`. See [csv-slot-chrome.md](../issues/gotchas/csv-slot-chrome.md). `Button.astro` is the pattern: named prefix and suffix regions, `chrome` emitted first.

## Notes

- Page files and layouts import atoms from `@atoms`, not from a deep path, unless a type is not on the public export.
- A new atom that is only used once inside a single section does not need to be an atom. Keep it next to that section.
- Astro icons are `<Icon name="tabler:…" />` from `astro-icon`. A React twin imports the matching icon from `@tabler/icons-react`.
- TextField, TextArea, and Select keep an error line in the layout (`min-h-[1lh]`). Do not render that line only when an error exists. Autofill styling has its own rule: [textfield-autofill.md](../issues/gotchas/textfield-autofill.md).
