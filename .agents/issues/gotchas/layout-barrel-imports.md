# Head component imports

## Symptom

In `astro dev`, the smoke page loads unstyled. `astro build` and preview stay fine.

## Rule

Import `GlobalStyles` and `ApplyColorMode` as default imports of the `.astro` file. Never through `@behaviors` or any other barrel.

```ts
import ApplyColorMode from '@behaviors/ApplyColorMode/ApplyColorMode.astro';
import GlobalStyles from '@behaviors/GlobalStyles/GlobalStyles.astro';
```

Documentation imports the library through the Vite aliases (`@atoms`, `@components`, `@behaviors/*`). `@csv-softworks/ui` resolves only after the package is installed in `node_modules`, so `astro dev` cannot read `package/` through that name.

## Why

Astro's serve-mode `containsHead` walk stops at a TypeScript barrel. The page then renders with `headInTree: false`. The first `Astro.slots.render()` in the tree flushes the document head into a slot string, and the slot parser drops those tags. Stylesheets and `/@vite/client` disappear.

ESLint `no-restricted-imports` blocks `@behaviors` in `documentation/pages/**/*.astro`.

## Where

The rule is in `eslint.config.js`. `documentation/pages/index.astro` is the page that owns `<head>`.
