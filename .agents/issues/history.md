# History

Shipped decisions. Still-true rules live in [gotchas](gotchas), not here.

## 2026-11-23 — DropdownMenu on the floating layer

DropdownMenu no longer has its own open, close, dismiss, or positioning code. `csv-dropdown-menu` and each `csv-dropdown-submenu` host a `FloatingController` with `role: 'menu'`, and the menu controller keeps only arrow keys, typeahead, highlight, and close-on-select. `DropdownMenu/positioning.ts` is gone. A panel that opens from an edge of its anchor writes `data-placement` (such as `bottom-start`), `data-offset`, `data-align-offset`, and `data-collision-padding`, and `panelPositionOptions` reads them for every host: DropdownMenu, Select, the Table filter, and Sidebar flyouts. The preference is not `data-side`, because `positionFloating` writes the resolved side there and Sidebar positions its panel against itself. A `role="menu"` panel mirrors a left or right placement when its direction is right-to-left, so the side follows the writing direction; other panels stay physical. On a host with both click and hover, a click on the trigger only opens, so it cannot close a submenu that the pointer just opened. An item's `closeOnSelect` now overrides the menu's in both directions. Arrow keys and Enter follow the highlighted item, so a hovered row is the one they act on. Tab closes the menu after focus has moved, including Shift+Tab back to the trigger.

## 2026-10-27 — Image atom and optimizeImage

The AstroWind `Image` wrapper is gone. `ImageAstro` and `ImageReact` take the same props and both call `imageAttributes` from `package/lib/image-optimizer/core.ts`, so they render the same `<img>`. A known CDN url gets a `srcset` and `sizes` through `unpic`. Neither component optimizes a local file: a raw import is served as the original. Sharp runs only through `optimizeImage` (`@csv-softworks/ui/image`), which is server-only and returns plain data that either component, or a React island prop, accepts. `optimizeImage.ts` is the only file that imports `astro:assets`, and the atoms never import it, so it stays out of island bundles. `image.responsiveStyles` was removed from `astro.config.ts` because nothing renders Astro's native `<Image />`.

## 2026-10-15 — Theme switch does not ease color

Buttons, fields, and the scrolled header transition `color` and `background-color` for hover and for the scroll fade. A `.dark` flip was riding those same transitions, so those surfaces eased while the rest of the page snapped. `ApplyColorMode` now sets `data-theme-switching` for the flip only. The scroll fade and hover transitions stay. The still-true rule is [theme-switch-transitions.md](gotchas/theme-switch-transitions.md).

## 2026-10-13 — Hash scrolling

The custom hash scroller is gone. It intercepted clicks and wrote its own history entry so it could correct fragment scrolling under the old fixed-background clip. Section `scroll-margin` now clears the sticky header on its own. Smooth scrolling is a class added after `astro:page-load`, so a load or a client-router swap still jumps.

## 2026-10-13 — Initial loading overlay

`InitialLoadingOverlay` covers the page until its gates finish, then fades out. The layout waits on `signal:intersect`. `Intersect` signals that after it stamps `no-intersect`, so the fade that would otherwise start before that script stays behind the overlay.

## 2026-10-13 — CSS reveal on glass

Scroll fades use `class="reveal"` on every surface, including `.glass` and other `backdrop-filter` elements. The separate JavaScript reveal path is gone.

## 2026-10-11 — Navigation progress bar

`NavigationProgress` is mounted from `LayoutTemplate`. It is a staged CSS transition, not measured progress: fast to 30%, a short step to 50%, then a slow ease that stops at 85%. `astro:page-load` takes it to 100% and fades it out. Prefetch and same-page hash links do not start it.

The persist id is `navigation-progress`, with no locale suffix, so the same node can finish after the swap.

A timer that wrote the width directly was tried because Cursor's embedded browser froze animation frames during the client-router fetch. Brave kept painting, so the CSS transition stayed.

## 2026-10-09 — Contact form and toaster localization

Form labels, errors, and toast copy come from `getContactPage(locale)`. Toaster chrome (notification region and dismiss) comes from `getUi(locale)`. Confirmation mail uses `contact-confirmation-en` or `contact-confirmation-ro`.

The notification send sets Resend `reply_to` to the visitor's address so the inbox can answer that person. `to` stays the site inbox (`contact@csv-soft.works`).

## 2026-10-09 — Resend on a static site

`POST /api/contact` is handled by `src/worker.ts`. Wrangler `run_worker_first` is `/api/*`, so the static asset layer does not swallow it. `astro dev` has no Worker, so `resendDevApi()` calls the same `contactWorker` from Vite, using `RESEND_API_KEY`.

## 2026-10-07 — Cloudflare Web Analytics

The beacon is `src/integrations/cloudflare-web-analytics`, token `CLOUDFLARE_WEB_ANALYTICS_TOKEN`, injected from the layout. Google Analytics in `config.yaml` stays unset. Partytown stays off.

## 2026-10-07 — Shared glass surface

One `.glass` utility (fill, border, blur, and shadow from tokens) replaced per-component glass variants.

## 2026-10-03 — Safari line waves

Dark mode on a real iPhone or Mac drew diagonal bands through the transparent canvas. The change that shipped sets `premultipliedAlpha: true` and writes `gl_FragColor = vec4(litColor * alpha, alpha)`. A `color-scheme` on the canvas does not fix the bands. Playwright WebKit on Windows does not show the bug.

## 2026-10-03 — Footer and illustrations on small screens

Footer layout and illustration sizing were adjusted so they fit a narrow viewport without horizontal overflow.

## 2026-10-02 — Mobile header

The mobile drawer scrolls inside itself (`overflow-x: hidden`, `overflow-y: auto`) and offsets its content by `--header-height`.

## 2026-10-02 — Language switch keeps the route

The language select used to drop the visitor on the home page of the other locale. `getAlternateLocaleUrl` plus the current search and hash keeps them on the same page (`/contact` ↔ `/ro/contact`).

## 2026-10-02 — Page views

Routes became thin locale files. Composition moved to `src/pages/_views`, with one view shared by `en` and `ro`.

## 2026-10-01 — Mobile UI

Section spacing, type, and a few overflow cases were tightened for narrow viewports. Later footer and header passes continued that work.

## 2026-09-29 — Fixed backgrounds

`FixedBackgroundSection` is a CSS grid: the background slot is `sticky` and `h-lvh`, the content slot paints on top. The earlier scroll-linked parallax is gone.

## 2026-09-28 — Mobile scroll performance

The home background stack (`AuroraGradient`, `FixedBackgroundSection`, and `HomeView`) was simplified so scrolling on a phone stays usable. LineWaves and Dither also stop their draw loop when the canvas is off-screen, hidden with CSS, or the tab is in the background (`runWhenCanvasVisible`).

## 2026-09-25 — Client navigation and field chrome

The shell shipped with `<ClientRouter fallback="swap" />`. Header regions persist, and the persist id includes the locale so a language switch does not keep the previous labels. Theme is reapplied on `astro:after-swap` from an inline script. Hash links scroll through `hashScroll` so the heading clears the sticky header.

Text fields keep a reserved error line. Chromium autofill is restyled with a delayed background and an inset accent wash. Icons are Tabler: `astro-icon` in Astro, `@tabler/icons-react` in React. The root font size steps to 18px at the `2xl` breakpoint.

## 2026-09-27 — SVG illustrations

SVG idle animations run only while their section is on screen. Mark the node with `data-in-view`. `src/utils/illustrationInView.ts` toggles a matching `*-in-view` class. `prefers-reduced-motion: reduce` leaves them off. The listener rebinds on each page load because `ClientRouter` swaps the DOM.
