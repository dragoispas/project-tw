# Texture rotation

[`texture.css`](../../../apps/web/src/styles/texture.css) paints a faded wood overlay on a host `::before`. `texture-rotate-*` turns that overlay. A repeating `background-image` cannot rotate on its own, so the overlay has to turn, and a turned rectangle no longer covers the host. The utility grows the overlay to `inset: -100vmax`. The host needs `overflow-clip`, or the spare paint leaves the box. On the sidebar footer, that spill covered the page. The sidebar `overflow-hidden` did not keep it in.

TODO: clean this up. Prefer a painting whose grain already runs the needed way: [`wood_fibre.png`](../../../apps/web/src/assets/textures/wood_fibre.png) is horizontal, [`wood_fibre_alt.png`](../../../apps/web/src/assets/textures/wood_fibre_alt.png) is vertical. Keep CSS rotation for a file that must turn. If rotation stays, size the overlay to the host instead of `100vmax`, and clip on the rotate utility so a caller cannot omit `overflow-clip`.

Rotated PNG copies avoid the overlay turn. They cost another download and decode when that orientation is used. The current files are already large: `wood_fibre.png` is about 9.8 MB, and the other paintings are about 5.2–8.0 MB. Compressing those files is a separate load-time cleanup.
