# Backgrounds

Each background lives in its own folder (`types.ts`, component, `index.ts`) and is re-exported from `package/backgrounds/index.ts`. `runWhenCanvasVisible` stays at `package/backgrounds/canvasVisibility.ts` because LineWaves and Dither share it.

| Export              | Kind                                      | Alpha                                                        |
| ------------------- | ----------------------------------------- | ------------------------------------------------------------ |
| `LineWaves`         | React + OGL canvas, `client:only="react"` | Transparent. Premultiplied alpha is required                 |
| `Dither`            | React + OGL canvas                        | Opaque (`alpha: false`). The premultiply pair does not apply |
| `AuroraGradient`    | Astro                                     | CSS / SVG, no WebGL                                          |
| `FloatingParticles` | Astro                                     | CSS / SVG, no WebGL                                          |

## LineWaves

Home used to mount LineWaves and Dither together. Both canvases call `runWhenCanvasVisible` (`package/backgrounds/canvasVisibility.ts`). The draw loop stops when the canvas is off-screen, hidden with CSS (`visibility`, `content-visibility`, or `display: none`), or the tab is in the background. A hidden canvas keeps a cheap frame watch so the loop can resume. A new canvas should use the same helper.

Any new transparent canvas must keep both halves of the Safari fix:

- `new Renderer({ alpha: true, premultipliedAlpha: true })`
- `gl_FragColor = vec4(litColor * alpha, alpha)`

Straight alpha draws hard diagonal bands on a real iPhone or Mac, and only in dark mode. `color-scheme` on the canvas does not fix it. Playwright WebKit on Windows does not reproduce it. Full note: [webgl-premultiplied-alpha.md](../issues/gotchas/webgl-premultiplied-alpha.md).

## Fixed background sections

`package/components/FixedBackgroundSection` is a one-column grid. The background slot is `sticky top-0 h-lvh`. The content slot sits on top of the same cell. That replaced an earlier parallax scroll implementation. Do not add a scroll listener to fake the stick.

`AmbientBackground` is the softer page wash (aurora). It is separate from the WebGL canvases. Its colors are `--aurora-1`, `--aurora-2`, `--aurora-3`, and `--particle` in `package/styles/tailwind/backgrounds.css`. A project replaces them on `:root` and `.dark` after importing the library CSS.
