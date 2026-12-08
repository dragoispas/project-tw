# Transparent WebGL canvases

## Symptom

On a real iPhone or Mac, a transparent canvas draws hard diagonal bands over a dark background. Light mode hides it. Playwright's WebKit on Windows does not reproduce it, because that build never uses Apple's compositor.

## Rule

Safari composites a transparent WebGL canvas as premultiplied alpha. Straight alpha (`premultipliedAlpha: false` plus `gl_FragColor = vec4(color, alpha)`) is what bands. `color-scheme` on the canvas does not fix it.

Keep both halves:

- `new Renderer({ alpha: true, premultipliedAlpha: true })`
- `gl_FragColor = vec4(litColor * alpha, alpha)`

`Dither` is opaque (`alpha: false`) and is unaffected. Any new transparent canvas needs the same pair.

## Where

`package/backgrounds/LineWaves/LineWaves.tsx`.
