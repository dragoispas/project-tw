# Agent knowledge base

Read this file, then open one document. Do not load the whole tree.

`AGENTS.md` at the repo root is the short copy Cursor always loads. `CLAUDE.md` does the same for Claude Code. Both only point here. `AGENTS.md` lists three invariants. Code comments that say `AGENTS.md` "WebGL canvases" mean that invariant, which points at the gotcha below.

Colocated notes stay next to the code. This tree summarizes them and holds task steps.

| Next to the code                                                    | What it owns                        |
| ------------------------------------------------------------------- | ----------------------------------- |
| [package/lib/csv-slot/README.md](../package/lib/csv-slot/README.md) | Slot chrome and nested region names |

The repository [README.md](../README.md) is the package readme.

## Skills

Follow these when doing the task.

| Task                        | File                                       |
| --------------------------- | ------------------------------------------ |
| New primitive               | [skills/add-atom.md](skills/add-atom.md)   |
| Tokens, glass, type, reveal | [skills/styling.md](skills/styling.md)     |
| Check a UI change           | [skills/verify-ui.md](skills/verify-ui.md) |
| Review a change             | [skills/review.md](skills/review.md)       |

## References

Maps of how the system works.

| Topic                           | File                                                         |
| ------------------------------- | ------------------------------------------------------------ |
| Stack, folders, scripts         | [references/architecture.md](references/architecture.md)     |
| Folders, parts, barrels         | [references/structure.md](references/structure.md)           |
| Astro and React twins           | [references/twins.md](references/twins.md)                   |
| Tailwind files and tokens       | [references/styling.md](references/styling.md)               |
| Canvases and sticky backgrounds | [references/backgrounds.md](references/backgrounds.md)       |
| Branches, commits, checks       | [references/way-of-working.md](references/way-of-working.md) |

## Issues

Gotchas are still true. Read the one that matches the area before editing it.

| Gotcha                                            | File                                                                                       |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| Safari bands on a transparent canvas              | [issues/gotchas/webgl-premultiplied-alpha.md](issues/gotchas/webgl-premultiplied-alpha.md) |
| Unstyled pages in `astro dev`                     | [issues/gotchas/layout-barrel-imports.md](issues/gotchas/layout-barrel-imports.md)         |
| Islands inside slots never hydrate                | [issues/gotchas/csv-slot-chrome.md](issues/gotchas/csv-slot-chrome.md)                     |
| Autofill paints a yellow or white field           | [issues/gotchas/textfield-autofill.md](issues/gotchas/textfield-autofill.md)               |
| Theme switch eases buttons, fields, or the header | [issues/gotchas/theme-switch-transitions.md](issues/gotchas/theme-switch-transitions.md)   |

[issues/history.md](issues/history.md) is the log of decisions that already shipped. A fixed bug stays there. It becomes a gotcha only while the constraint is still in the code.
