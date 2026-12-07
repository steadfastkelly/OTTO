# Memory: tile-render

What every run of this loop has learned. The planner reads it first, the reviewer checks "Works" every round, the scribe updates it after each round. Edit it yourself any time.

## Works (do not break)

- Hero reverse at p=1 reads peach-amber on the face with deeper amber edges (`glass` attenuation `#eb9a45` / 20, `reverse` 15).
- Amber layer edge is not white or black: `glassEdge` attenuation 8, envMapIntensity .26, emissive `#a8500f` at .3.
- Bronze is satin (`bronze.roughness` .62) and does not clip to cream at full reverse.
- Hero cloth folds are navy, not violet.
- Desktop hero tile scale is .74. Mobile fit formula is unchanged.
- WebGL context loss shows a status line and reloads on restore.
- `node loops/checks/site_check.js --hero 0,0.55,0.9,1 --shots engraving,profile,reverse,family` exits 0; at 390 and 1440: `pass` true, overflow 0, `failedStills` [], errors [].
- Reverse still (`loops/.out/390-still-reverse.png`, `1440-still-reverse.png`): face peach-amber near (232,163,97), mark floor near (239,187,135) and not cream, inside the hero p=1 range (190,132,83) to (241,186,125). Bronze reads satin with faint brush texture, no dominant vertical stripes. Ring and strokes read as a recessed cut, not black line art.
- Reverse still values in `vignette-v4/product-details.js`, all inside the `reverse` branch: key light position (-26,17,67), intensity 1.7; coating mesh `tile.children[0].children[2].children[1]` has `receiveShadow=false`; tile scale s=.74; camera (18,-12,47) x s; look-at (0,0,4) x s; floor -7 x s. Fov 35, rim 1.5, fill .85, ambient .12, shadow bias -.000055, normalBias .009 unchanged.
- Engraving and profile stills are pixel-identical to the pre-change baseline at 390 and 1440.
- The four 390 hero frames (p 0, 0.55, 0.9, 1) are pixel-identical to the pre-change baseline. `git diff --quiet HEAD -- vignette-v4/index.html` exits 0.
- Mobile clearance at 390: header ends near y=65, headline near y=205, tile top edge at about y=290 to 300 in every hero frame.
- Added lines in `git diff -- vignette-v4/` match none of `material\.|\.clone\(\)|attenuation|toneMapping|environment`. Shared `glass`, `glassEdge`, `reverse` and `bronze` are not mutated.
- `python3 loops/checks/text_rules.py --changed` prints `"pass": true`, violations [].
- `memory/decisions.md` has a `Fixed 2026-12-07` entry under "Amber back and warm site pass" listing every old-to-new reverse still value, and no `Open: ... Not fixed.` line.

## Tried and failed

- Raising absorption alone did not remove a white edge on the clear layer. The cause was the side wall mirroring bright studio panels.
- Attenuation `#e4882c` at distance 12 made the reverse read as opaque orange plastic.
- Reverse still, tile scale 1 to .74 alone (shorter glass path): still dark red-brown. With the lights fixed it shifts the blue channel by only about 10 levels.
- Reverse still, scale .74 plus `receiveShadow=false` on the bronze coating, key light left at (40,48,38): still dark red-brown. The flag only helps once the key is aimed (about +20 levels).
- Reverse still, key intensity 3.0 at the new position: mark floor and face centre went cream. 1.9 was still paler than the hero. 1.7 matched.
- Treating the vertical stripes on the reverse still as shadow acne was wrong. They were the bronze brush texture under dim light; shadow bias and normalBias did not need changing.

## Watch for

- Transmissive meshes only see opaque objects behind them.
- The stills in `product-details.js` reuse the hero materials under different, dimmer lighting.
- A full check takes several minutes. Do not run two browsers at once.
- The bronze is metalness 1: it returns almost no light unless the key sits near the camera's mirror direction off the back face. For camera (18,-12,47) that is about (-18,12,47). Fix light direction before touching scale, shadows or materials.
- `cloneTile` uses `original.root.clone(true)`: meshes are per capture, materials are shared. Per-mesh flags (`receiveShadow`, scale) are safe; any `material.` write changes the hero.
- Family still tile faces change between captures (`Math.random()` in `vignette-v4/index.html` line 437). Compare ivory, wood ground and shadows, not a pixel diff.
- 1440 hero frames differ from baseline by 0.5 to 4.4 percent of pixels from the desktop-only idle float (`Math.sin(t)*.35`). Capture timing, not a regression. The 390 frames have no float and must be pixel-identical.
- At hero p0.55 the amber layer seen from its inner side reads dark red-brown. It predates this loop and is identical to baseline. Not in scope for the still.
- Copy `loops/.out/*.png` to `loops/.out/baseline/` before the first edit; the pixel checks need it.
- Specification section 9's reverse still row (line 382: camera (18,-12,47), look-at (0,0,4)) is superseded by `memory/decisions.md`. The specification itself was not edited.

## Run log

- 2026-12-07, goal: section 03 reverse still reads transparent amber over bronze with readable mark, in the hero p=1 family, hero untouched. Round 1: met. 11 of 11 checks pass, no failures, no regressions. Not committed.
