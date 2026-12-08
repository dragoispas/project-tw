# Way of working

Remote: `git@gitlab.com:CristianVasile23/csv-softworks-presentation-website.git`.

## Branches and commits

| Prefix     | Use                                      |
| ---------- | ---------------------------------------- |
| `feature/` | New behavior                             |
| `fix/`     | A bug                                    |
| `chore/`   | Tooling, docs, cleanup                   |
| `utility/` | One-off helpers that are not the library |

Commit subjects use a bracket tag, then a short summary: `[Feature]`, `[Fix]`, `[Content]`, `[Functionality]`, `[Structure]`. Merge commits land on `main` from those branches.

Create a commit or push only when asked.

## Before handing work off

- UI, layout, or client state: follow [verify-ui.md](../skills/verify-ui.md).
- Run `npm run check` (`astro check`, ESLint, Prettier) and `npm test` when the change is ready to review.
- A non-trivial library change: follow [review.md](../skills/review.md). Copy, token, and one-line fixes skip it.
- Non-trivial changes start as a plan, then land in code. Prefer editing the existing module over a new abstraction.

## Dev server

`astro dev --background`, then `astro dev stop`, `astro dev status`, and `astro dev logs`. A missing stylesheet that only happens in dev is usually the head-import rule, not a Tailwind bug. See [layout-barrel-imports.md](../issues/gotchas/layout-barrel-imports.md).
