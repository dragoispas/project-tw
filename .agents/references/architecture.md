# Architecture

`@csv-softworks/ui` is an Astro component library with React islands. Consumers compile the `.astro` source. The library lives in `package/`. That is what `npm publish` packs.

`srcDir` is `documentation`. Astro always routes pages from `<srcDir>/pages`, so the documentation site lives in `documentation/pages`. `documentation/` is not in the package `files` list.

## Stack

| Layer           | What this repo uses                               |
| --------------- | ------------------------------------------------- |
| Astro           | `^7.3.3`, `output: 'static'` in `astro.config.ts` |
| React           | `^19.2.8` with `@astrojs/react`                   |
| Tailwind        | v4 via `@tailwindcss/vite`. Tokens in CSS         |
| Package manager | npm (`package-lock.json`). Node `>=24.16.0`       |

Path aliases: `@atoms`, `@components`, `@lib`, `@backgrounds`, `@behaviors`, `@icons`. They are authoring aliases in `tsconfig.json` and `astro.config.ts`. Published source uses those aliases, so a consumer must set the same ones or import the package export map.

## Directory map

| Path                  | Role                                                                                                         |
| --------------------- | ------------------------------------------------------------------------------------------------------------ |
| `package/atoms`       | Primitives. Import `@atoms`.                                                                                 |
| `package/components`  | Composites: Hero, Content, Sidebar, Tabs, pricing and call-to-action cards, glow, ambient background, theme. |
| `package/backgrounds` | LineWaves, Dither, aurora, particles. Each one is its own folder.                                            |
| `package/behaviors`   | GlobalStyles, ApplyColorMode, Intersect, NavigationProgress.                                                 |
| `package/lib`         | `csv-slot`, `csv-toaster`, `image-optimizer`, `cn`, `id`.                                                    |
| `package/styles`      | Tailwind entry, tokens, glass, reveal.                                                                       |
| `package/icons`       | SVG sources for the spinner and toaster.                                                                     |
| `documentation/pages` | Documentation site. `astro dev` and `astro build` serve this.                                                |
| `testing`             | Vitest harness. Not published. How to test a component is in [testing/README.md](../../testing/README.md).   |
| `package/index.ts`    | Public barrel.                                                                                               |

## Package entries

| Import                         | File                                       |
| ------------------------------ | ------------------------------------------ |
| `@csv-softworks/ui`            | `package/index.ts`                         |
| `@csv-softworks/ui/styles.css` | `package/styles/tailwind/base.css`         |
| `@csv-softworks/ui/behaviors`  | GlobalStyles, ApplyColorMode, and the rest |
| `@csv-softworks/ui/toaster`    | `toast` and `CsvToaster`                   |
| `@csv-softworks/ui/slot`       | `CsvSlot`                                  |
| `@csv-softworks/ui/image`      | `optimizeImage`. Astro server code only    |

A consumer mounts `GlobalStyles` and `ApplyColorMode` from their `.astro` files inside `<head>`, then `Intersect` and `CsvToaster` in the body. Import those two head components directly. A barrel drops styles in `astro dev`.

## Scripts

| Script         | Command                         |
| -------------- | ------------------------------- |
| `dev`, `start` | `astro dev`                     |
| `build`        | `astro build`                   |
| `test`         | `vitest run --coverage`         |
| `test:watch`   | `vitest`                        |
| `check`        | `astro check`, ESLint, Prettier |
