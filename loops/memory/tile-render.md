# Memory: tile-render

What every run of this loop has learned. The planner reads it first, the reviewer checks "Works" every round, the scribe updates it after each round. Edit it yourself any time.

## Works (do not break)

- Hero reverse at p=1 reads peach-amber on the face with deeper amber edges (`glass` attenuation `#eb9a45` / 20, `reverse` 15).
- Amber layer edge is not white or black: `glassEdge` attenuation 8, envMapIntensity .26, emissive `#a8500f` at .3.
- Bronze is satin (`bronze.roughness` .62) and does not clip to cream at full reverse.
- Hero cloth folds are navy, not violet.
- Desktop hero tile scale is .74. Mobile fit formula is unchanged.
- WebGL context loss shows a status line and reloads on restore.

## Tried and failed

- Raising absorption alone did not remove a white edge on the clear layer. The cause was the side wall mirroring bright studio panels.
- Attenuation `#e4882c` at distance 12 made the reverse read as opaque orange plastic.

## Watch for

- Transmissive meshes only see opaque objects behind them.
- The stills in `product-details.js` reuse the hero materials under different, dimmer lighting.
- A full check takes several minutes. Do not run two browsers at once.

## Run log
