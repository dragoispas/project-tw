# Frontend review

Reviewed 22 Dec 2026, from `apps/web` as it stands now. This is a note on what to keep, what is drifting, and what to clean up. It is not a rewrite plan.

`apps/web/src/components/ui` was left out of the component-by-component pass. Live screens still import it, so those call sites are in scope. Typecheck (`npm run typecheck -w web`) currently passes.

The intended shape of the app is in [`.agents/frontend`](../../.agents/frontend/README.md): atoms, feature components, pages, routes, shell, tokens in `app.css`. The notes below use that shape as the reference.

## What is in place

The signed-in shell, route table, and path constants are real. `AppSidebar` is composed from `components/Sidebar`. The village settlement view is a feature built from atoms. The atom library has a consistent folder split, Tabler icons, `cn`, and a Floating UI layer for overlays. Dialog is a native `<dialog>` with a stack. Tokens live in `app.css`. The parchment theme, wood textures, and simple iron frame are documented and used.

The settlement economy loop works on the village view: villagers, construction, recruitment, unit create / feed / house / dissolve / support. The map, settlements list, account, and world screens still use the mechanic-verification markup.

## How to read the findings

Each item names the files, what is wrong, and why it matters for maintenance. Severity is about cleanup risk, not about whether the current mechanic screens can be clicked.

| Severity | Meaning                                                                                      |
| -------- | -------------------------------------------------------------------------------------------- |
| High     | Blocks the UI-library cutover, splits the app into two products, or will keep producing bugs |
| Medium   | Makes the next feature harder, or the same idea is implemented two ways                      |
| Low      | Local inconsistency, leftover, or polish                                                     |

---

## High

### 1. Two UI stacks are live at once

The village settlement view, settlement page chrome, and app sidebar use `@atoms`. These still import the deprecated `components/ui` library:

- [`apps/web/src/pieces.tsx`](../../apps/web/src/pieces.tsx) — `CreateUnitForm`, `CommandForm`
- [`apps/web/src/pages/Settlement/SettlementLegacy.tsx`](../../apps/web/src/pages/Settlement/SettlementLegacy.tsx)
- [`apps/web/src/pages/Map/MapPage.tsx`](../../apps/web/src/pages/Map/MapPage.tsx) — through `CommandForm` and `SettlementMap` in `pieces.tsx`

`SettlementPage` keeps a Village / Legacy toggle, so both settlement UIs ship together. Removing `components/ui` today would break Map, Legacy, and the forms those screens share.

The same unit actions exist twice:

| Action                                   | Village view                               | Legacy / Map                  |
| ---------------------------------------- | ------------------------------------------ | ----------------------------- |
| Create unit                              | `SettlementScene/parts/CreateUnitForm.tsx` | `pieces.tsx` `CreateUnitForm` |
| Send support                             | `SettlementScene/parts/CommandForm.tsx`    | `pieces.tsx` `CommandForm`    |
| Buildings, villagers, recruitment, units | drawer parts                               | `SettlementLegacy.tsx`        |

The two command forms already disagree. The atom form uses `returnSettlementId` `''` for origin. The ui form uses `'origin'` and maps it back to `''` on submit. Keep one form.

`pieces.tsx` also holds labels, duration text, food-supply math, and `SettlementMap`. Domain helpers and leftover screens sit in one root file.

**Cleanup:** pick the surviving screens, move the helpers out of `pieces.tsx`, delete the duplicate forms, then drop `components/ui` and the packages only it uses.

### 2. Game state is one provider that owns fetch, commands, and UI selection

[`apps/web/src/game.tsx`](../../apps/web/src/game.tsx) is the data layer, the command layer, and a bit of UI state (`selectedMapId`, `orderNotice`). Every signed-in page calls `useGame()` and re-renders when any of that changes.

Concrete problems:

- Load and mutation `fetch` calls are copied. There is no shared client for the Clerk token, JSON body, or `{ error }` handling.
- `getToken()` can return `null`. The code still sends `Authorization: Bearer ${token}`.
- Mutation helpers do not catch network failures. A thrown `fetch` or a non-JSON error body becomes an unhandled rejection.
- Several commands (`startProject`, `recruit`, `cancelProject`, `setSpeed`, `changeConstructionWorkers`) rely on `readSettlements` for errors. That works, but the pattern is not shared with unit commands.
- After a command, refresh is uneven. Create / dissolve / supply / housing reload settlements. Support, retreat, and dismiss do not. Map data is loaded once per world and never refreshed after placement-affecting actions.
- `GameProvider` replaces the whole shell with `<p>Checking server...</p>` or `<p>Server unavailable: …</p>`. The sidebar disappears during load and on failure.
- `error` stays on the context after a failed load, but the provider has already returned the error paragraph, so consumers never see it.
- Account loads `/me` on its own, with a third copy of the token-and-fetch pattern.
- There is no in-flight guard. Two villager clicks send the same `settlement.villagers` snapshot. The second write can undo the first.

World settings and live settlement data belong on the server. The client still needs one place that loads a world, runs a command, and publishes the result. That place is currently a 470-line component.

**Cleanup:** extract an API client, split read models from commands if the provider stays, keep selection state on the page that owns it, and show load / error inside the shell.

### 3. Pages do not follow the page convention

[architecture.md](../../.agents/frontend/references/architecture.md) says each screen lives in `pages/<Name>/`, built from atoms. Today:

| Screen                      | What it actually is                                      |
| --------------------------- | -------------------------------------------------------- |
| Settlement village          | Feature component, atoms, mixed quote style              |
| Settlement legacy           | Mechanic page, `components/ui`, duplicate of the drawers |
| Map                         | Mechanic markup, map widget in `pieces.tsx`              |
| Settlements, Account, World | Bare headings, lists, native buttons                     |
| Signed-out                  | Unstyled `h1` and Clerk buttons in `App.tsx`             |

`main` has no padding. Commented-out rules in `app.css` used to pad `main` and style headings. Village view wants a full-bleed scene. The other screens sit flush against the sidebar.

There is no catch-all route. An unknown path renders an empty `main`.

**Cleanup:** give each page a layout that uses atoms, keep the village scene full-bleed on purpose, and add a not-found screen.

### 4. The glass variant has no stylesheet

Removed after this review. Button, Chip, Card, Ribbon, Switch, and Dialog no longer offer `glass`.

### 5. Live screens still depend on `components/ui` packages

`apps/web/package.json` still lists libraries that the atom app does not import:

- `@ark-ui/react`
- `@base-ui/react`
- `lucide-react`
- `tailwind-variants`
- `input-otp`
- `react-day-picker`

Those belong to `components/ui`. `hooks/useIsMobile.tsx` is only imported by the deprecated ui sidebar. After the ui folder goes, that hook and those packages can go with it, unless a new screen needs them.

`tw-animate-css` is imported from `app.css`. Confirm whether any remaining atom still needs it before dropping it.

---

## Medium

### 6. Three formatting dialects

There is no Prettier, ESLint, or Biome config. Style follows whoever last touched the file.

| Dialect                      | Where                                                                                                                                                                                           |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Single quotes, semicolons    | Most atoms, Sidebar, many SettlementScene drawers, AppSidebar                                                                                                                                   |
| Double quotes, semicolons    | `App.tsx`, `SettlementPage`, `SettlementLegacy`, `SettlementScene.tsx`, `VillageStage`, `BuildingIcons`, `SectionIcons`, `TroopAmount`, `FoodResourceDetails`, `placeholders.tsx`, `Image` atom |
| Single quotes, no semicolons | `main.tsx`, `game.tsx`, `pieces.tsx`, Map / Settlements / Account / World, `AppRoutes.tsx`                                                                                                      |

Import paths disagree too: `@/game.js` and `@/pieces.js` on older files, `@/game` and `@/pieces` on newer ones.

**Cleanup:** add a formatter and a lint script, then format the tree in one commit so later diffs stay readable.

### 7. Feature folders do not share one internal style

`Sidebar` is the closer match to the atom rules: `types.ts`, `styles.ts`, `constants/`, `hooks/`, `parts/`, compound `Object.assign`, `displayName`, JSDoc on the public props.

`SettlementScene` is a large feature with a partial split:

- No `parts/index.ts`
- `placeholders.tsx` sits at the feature root
- `styles.ts` uses double quotes; several parts use single quotes
- Props types live in `types.ts` for the scene, and inline in `ResourceAmount`, `TroopAmount`, `CreateUnitForm`, `CommandForm`
- `sceneHudClasses` is unused
- `drawerClasses` ends with a trailing space
- `drawerSectionClasses` repeats the `gap` that `Stack` already owns
- Internal imports are relative. Sidebar parts import `@components/Sidebar/...` from inside the same folder

`SettlementScene/types.ts` derives `SettlementBuilding` from `buildingLevels` in `pieces.tsx`. The contracts package already has `Buildings` and `VillagerJob`.

**Cleanup:** one feature-folder recipe, matching Sidebar. Keep game labels and building lists next to the feature or in a small game module, typed from `@game/contracts`.

### 8. Routing and links are incomplete

- `paths.settlement(id)` exists. `AppRoutes` still hard-codes `/settlements/:settlementId`.
- The atom `Link` and `Button href` render a plain `<a>`. In-app navigation uses React Router `Link` on Settlements, and a click handler on a wrapper `div` in `SidebarLink`.
- `Button` with `href` always sets `rel="noopener noreferrer"` when `target` is set. That is fine for external links. It is the wrong default for in-app routes, which is why the sidebar intercepts clicks on the parent.
- Settlements list links with the router. Account and World use native buttons. Map hexes are SVG polygons with `role="button"`.

**Cleanup:** one in-app link that uses the router and the atom look. Route paths should come from `paths`.

### 9. Client game lists can drift from the server

[`buildingLevels`](../../apps/web/src/pieces.tsx) is the client’s list of offered buildings. The server list is `stageOneBuildings` in [`apps/server/src/buildings.ts`](../../apps/server/src/buildings.ts). They currently match. Nothing keeps them matching.

Troop labels, villager job labels, duration text, and food-supply sentences also live only on the client. Display math is allowed. A second copy of “which buildings can be upgraded” is a rules leak.

The known production-rate split (`productionPerHour` vs `foodPerHour` vs `foodPerHourBreakdown`) is already recorded in [`.agents/general/issues/settlement-production-rates.md`](../../.agents/general/issues/settlement-production-rates.md). VillageStage still branches on `resource === "food"`.

### 10. `lib/floating` depends on atoms and owns look

[architecture.md](../../.agents/frontend/references/architecture.md) says `lib` is shared building blocks with no look of their own. [`FloatingPanel`](../../apps/web/src/lib/floating/FloatingPanel.tsx) imports `Box` from atoms and applies `floatingSurfaceClasses` (border, radius, shadow, motion). Overlay atoms then add padding.

That inverts the layer: atoms are supposed to sit on lib, and lib is not supposed to import atoms.

**Cleanup:** keep positioning and portal logic in lib. Let the overlay atoms own the surface, or document that floating surfaces are the exception.

### 11. Atom public APIs are uneven

The library is usable. These gaps will show up as soon as more screens adopt it:

- `className` lands on different nodes. TextField and TextArea put it on the control. Select puts it on the trigger. Switch puts it on the root when a label exists, and on the track when it does not.
- TextField, TextArea, Select, Text, Image, Link, Price, Spinner, Sprite, Chip have no `displayName`. Compound atoms that do set it are easier to debug.
- Divider types declare `ref`. Most other atoms rely on React 19 ref-as-prop and spreading `...rest`. Button and IconButton types do not mention `ref`, while Tooltip / Popover / DropdownMenu require a child that accepts one.
- Select has no `required`. The village command form disables submit until a destination is chosen. The old form used the native `required` attribute.
- Select reads `child.type === SelectOption`. Options wrapped in a custom component are dropped. That is documented, and it is still a sharp edge.
- There is no Alert, Banner, or Empty state. `SettlementPage` already has `TODO: Use alert from atoms/components instead`.
- `Spinner` exists. Load and error screens do not use it.
- Price renders raw `span`s instead of `Text`.
- Image is the atom that still uses double quotes.

React 19 can pass `ref` as a prop, and Box / Stack / Button spread `...rest` onto the DOM node, so overlay triggers can work. The types and the missing `forwardRef` still make that contract implicit.

### 12. Global CSS still styles the mechanic pages

[`app.css`](../../apps/web/src/app.css) holds the theme and then a second stylesheet for the old screens: `.map-*`, `.unit-*`, `.building-*`, `.logout`, `.notice`, `.unit-form`, `.settlement-extra`.

`.notice`, `.unit-form`, and `.settlement-extra` have no remaining className in live TSX. `.logout` is only on the Account page. The sidebar already signs the player out.

A global rule restyles every `main button` that lacks `data-slot="button"`, `tooltip-trigger`, or `select-trigger`. Atom buttons set `data-slot="button"`. Resource and troop HUD triggers set that slot on a `Stack as="button"` so they escape the mechanic button chrome. Feature markup is compensating for page CSS.

`[data-slot="tooltip-trigger"]` styles the old ui tooltip. Atom tooltips do not use that slot.

Focus rings also disagree: atoms use `ring-ring`. Mechanic controls and map hexes use `outline: 2px solid CanvasText`.

**Cleanup:** after the mechanic screens move to atoms, delete the leftover rules and the global button restyle.

### 13. Tokens are bypassed in the shell

`AppSidebar` paints the header and footer with `bg-[#963233]` and the wood panel with `bg-[#6F4E37]/20`. Both header and footer still have `TODO: Add a texture instead of the color`. Frame metal in `app.css` is `#3a3e44`.

The light theme is otherwise token-driven. Hard-coded hex values will not follow a later theme change. `app.css` says light theme only. `.dark` exists as a variant, and there is no `.dark` token block.

### 14. Settlement scene layout is desktop-only

The drawer is `w-96` and always open. The shell sidebar is always in the row. There is no narrow layout. Popover already treats 768px as the mobile breakpoint. The settlement scene does not.

The Village / Legacy toggle is `absolute` over the scene at `z-50`. Legacy adds `h-20` so content clears it. Village does not. Building icons sit on the left of the same stage.

Section icon buttons change color when selected and do not set `aria-pressed`. The page-level view toggle does.

### 15. Command feedback is split across pages

`commandTroopUnit` writes `orderNotice`. Map shows the success sentence. The settlement drawers show the error for that unit. Sending support from the village view can succeed with no success message on that screen.

`actionError` is global, so a failed upgrade on one settlement still shows after navigating to Map.

### 16. Refresh model will not carry stage 2

[TECHNICAL_ARCHITECTURE.md](TECHNICAL_ARCHITECTURE.md) says the page updates when the player loads it or sends a command. Stage 2 in the roadmap asks for incoming attacks without a reload. The current provider has no polling, no focus refresh, and no live channel. That can wait. The provider should still be shaped so a later refresh does not require rewriting every command.

Arrivals already resolve on `GET /units`. A player who sits on Map will not see a unit arrive until something else reloads units.

---

## Low

### 17. Dead and unused assets

- `assets/settlement/settlement.jpeg` is unused. VillageStage uses `settlement_alt.jpeg`.
- `assets/settlement_2d/` (`layout.jpeg`, `layout_described.jpeg`, castle levels, `castleImage`, `settlementLayout`) is unused.
- Sprite registry includes frames the current shell does not draw (`iron-frame`, embossed, ornate). Fine if those are next. Worth a keep-or-drop pass with the unused settlement art.

### 18. Village HUD details

- Iron uses `IconBowl`. Food uses `IconMeat`. The set is placeholder, and iron currently reads as a dish.
- `BuildingIcons` lists every `buildingLevels` entry, including level 0 military buildings. The icons open a tooltip and do nothing else.
- Construction is only in the accessible name (`under construction`), not in the icon treatment.
- ResourceAmount, TroopAmount, and FoodResourceDetails each define their own `BreakdownRow` / `signedAmount`.
- Resource tooltips show net food per hour. Wood, stone, and iron show gross output. That matches the contract split, and it is easy to misread.

### 19. Forms still carry mechanic leftovers

- Village `CreateUnitForm` posts to `action="/units"`. Submit is prevented, so this only matters if script fails. The real path is `/worlds/:worldId/units`.
- Number fields can submit `NaN` if the value is cleared. The server should reject that. The client does not.
- Dissolve always sends every troop and the whole food supply. The API allows a partial dissolve. The UI only offers the full action.
- Map “units away” takes upkeep rates from `settlements[0]`. A player with several settlements can see the wrong food-duration sentence.

### 20. Accessibility leftovers on mechanic screens

Village drawers label the villager and worker `+` / `-` buttons. Legacy uses bare `+` and `-`. Map retreat, World speed, and Account logout are native buttons under the global `main button` rule. Map hexes are keyboard-reachable. Selecting a hex does not open the settlement.

Signed-out markup has no landmark styling and no skip link. The document title stays `Strategy Game` on every route.

### 21. Docs and README lag the app

- Root `README.md` still describes an earlier foundation: combat and economy “still ahead”, Vite proxying only `/health` and `/worlds` (`/me` is proxied too), and design files `GAME_DESIGN.md` / `MVP_SPEC.md` that are not in `docs/`.
- [atoms.md](../../.agents/frontend/references/atoms.md) lists content atoms and omits `Sprite`.
- [components.md](../../.agents/frontend/references/components.md) uses a language select and a theme toggle as the example features. Neither exists.
- SettlementPage TODO asks for an alert atom that is not in the library.
- TextField `styles.scss` still has `TODO: Fix selection color`.

### 22. No frontend tests, no lint script

The web workspace scripts are `dev`, `build`, `typecheck`, and `preview`. There is no test runner and no lint. Server review already called out missing tests. The client has the same gap: food-duration text, command-form origin mapping, and route helpers have no checks.

### 23. Smaller atom and shell notes

- `Headline` and `Section` read as marketing-page primitives (`mb-8 md:mb-12`, italic tagline). They are unused by the game screens. Keep them if a later public site needs them. They are a different product voice from the settlement UI.
- `Chip` without `href` is a `span` with `cursor-default`. Fine. With `href` it uses the atom `Link`, which is not router-aware.
- `useFloatingDismiss` calls `preventDefault` on Escape in the capture phase while a panel is open. That is there so a parent dialog stays open. It is easy to break if another Escape handler is added.
- Dialog stack state is a module-level array. That matches a single document. It is worth remembering if dialogs are ever rendered in more than one root.
- `GameProvider` context value is a new object every render. Combined with one context for the whole game, every consumer updates together.
- Chosen world is not persisted. Reload returns to the oldest world.
- Test speed sits on the World page in the player chrome.
- `index.html` has no theme-color or description. Acceptable for now.

### 24. World-switch and stale data

Changing world sets `chosenWorldId` and reloads. Until that load finishes, the previous world’s settlements and units stay on screen. `selectedMapId` is not cleared. A command fired in that window uses the new world id and an old settlement id.

---

## What is already in good shape

- Atom folder layout, barrels, and `@atoms` imports on the new screens
- Sidebar compound API, flyout, collapse, and keyboard notes
- Token table in `app.css` and the wood / frame utilities
- Tabler as the icon set on atoms and features
- Native dialog, focus restore, and overlay dismiss working with Floating UI
- Contracts package as the shared response types
- Village settlement drawers covering the stage 1 loop with atoms
- Typecheck clean

## Suggested cleanup order

1. Freeze new work on `pieces.tsx`, `SettlementLegacy`, and `components/ui`.
2. Move labels, duration helpers, and the map widget out of `pieces.tsx`. Keep one `CreateUnitForm` and one `CommandForm`.
3. Rebuild Map, Settlements, Account, World, and signed-out with atoms. Then remove Legacy and the ui folder.
4. Drop unused ui packages and `useIsMobile` if nothing remaining needs them.
5. Add a formatter and lint script. Format once.
6. Introduce an API client and stop copying fetch blocks. Put load and error inside the shell.
7. Glass variant removed.
8. Delete leftover `app.css` mechanic rules and hard-coded sidebar colors.
9. Align feature folders, router links, and docs (`Sprite`, README, production-rate branch).
10. Add a few client tests around helpers and command forms before stage 2.

Items 1–4 unblock the UI-library removal. Items 5–8 stop the tree from drifting again. The rest can follow as screens are rebuilt.
