# Architecture

[`apps/web`](../../../apps/web) is the web app. It is a React application built with Vite.

## Stack

| Layer | What this app uses |
| --- | --- |
| UI | React 19 |
| Build | Vite 8, `@vitejs/plugin-react` |
| Language | TypeScript. Check with `npm run typecheck -w web` |
| Style | Tailwind v4 via `@tailwindcss/vite`. Tokens live in [`apps/web/src/app.css`](../../../apps/web/src/app.css). Sass is installed for stylesheets that need it |
| Class names | The `cn` package. Import `cn` from `'cn'` |
| Icons in atoms | `@tabler/icons-react` |
| Overlay position | `@floating-ui/react`. Select is the example |
| Package manager | npm workspaces. The web workspace is `apps/web` |

## Aliases

Declared in [`apps/web/tsconfig.json`](../../../apps/web/tsconfig.json).

| Alias | Path |
| --- | --- |
| `@atoms` | `apps/web/src/atoms/index.ts` |
| `@atoms/*` | `apps/web/src/atoms/*` |
| `@components/*` | `apps/web/src/components/*` |
| `@hooks/*` | `apps/web/src/hooks/*` |
| `@/*` | `apps/web/src/*` |

Pages and features import atoms from `@atoms`. One atom imports another through `@atoms/...` when it needs that module directly. [`Card`](../../../apps/web/src/atoms/structure/Card/Card.tsx) does this with `Box` and `Stack`.

## Scripts

From the repo root:

| Script | Command |
| --- | --- |
| Dev server | `npm run dev:web` |
| Typecheck | `npm run typecheck -w web` |
| Production build | `npm run build -w web` |

## Where UI code lives

| Path | Role |
| --- | --- |
| `apps/web/src/atoms` | Primitives. See [atoms.md](atoms.md) |
| `apps/web/src/components/<Name>` | Features built from atoms. See [components.md](components.md) |
| `apps/web/src/app.css` | Tailwind entry and theme tokens. See [styling.md](styling.md) |
| `apps/web/src/App.tsx` | Application shell. Leave it alone when the task is a primitive or a feature component |

`apps/web/src/components/ui` is deprecated. Do not import it, extend it, or document what is inside it.
