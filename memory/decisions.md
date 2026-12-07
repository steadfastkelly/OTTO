# Owner decisions

Settled by the owner. Do not reopen without new facts.

## Repo and process
- 2026-12: Push only to steadfastkelly/OTTO. ottomahjong/website is read-only. No PR unless asked.
- 2026-12: No AI-generated images as implementation evidence. Real browser captures only.
- 2026-12: Preserve the hero, lighting, materials, engraving, orbital motion, typography, mobile-first composition.

## Box (revision 5)
Full numbers live in `docs/packaging/build.mjs`. All measurements are shown in mm and inches.
- Inspiration is the Mahjong Atelier box photo: tiles sit upright in foam as the box opens.
- 160 tiles, four shrink-wrapped packs of 40, 8 across × 5 deep, two wells × two packs.
- Box 409 × 213 × 75 mm, navy soft-touch, blind mark outside, "One Table. Three Others." inside the lid.
- Finger notches on the rear edge only of anything snug in foam.
- Tray: sleeve (blind-embossed) with four 5×7 in guides, over two navy plastic 5×7 in shufflers; dice pouch with two 16 mm navy dice, bronze pips; four bone silicone rods about 6 in long, drinking-straw thickness; bronze stainless dealer tile 5 mm thick, Otto mark one side, "Dealer" the other.
- Both a top tray and a leather-look zip pouch. The pouch must carry all 160 tiles.
- Jokers 1 to 8. Solid flowers only. Spare slots take jokers and blanks (8 blanks).
- Removed: Charleston coins, paddles, coil collectible.

## Interpretations I made that the owner did not contradict
- "Rotate tiles 45 degrees" was built as 90 degrees (upright).
- "Bling embossed" was read as blind embossed.

## Still assumptions, need a factory or sample
- Shuffler thickness 2.5 mm, rod diameter 6 mm, zip pouch gusset about 56 mm.

## Reference documents and how they rank (2026-12-07)
1. Owner's latest instruction in chat.
2. `handoff/OTTO_Tile_Rendering_Specification.md`: tile geometry, artwork, materials, engraving, lighting, animation.
3. `handoff/OTTO_Vignette_Technical_Handoff.md`: V4 baseline, file map, scroll and orbit math, brand tokens (section 11), QA gate. Its packaging fit table (370.55 × 247.85 × 69 mm box) is the old candidate and is superseded by owner-approved revision 5 in `docs/packaging/`.
4. `handoff/reference/style.css`: shared OTTO brand stylesheet v7. V4's Cormorant headings and warmer ivory are intentional overrides.
- That handoff says "no fake waitlist" and no CTA before price is confirmed. The owner approved a waitlist on 2026-12-07; it is built unwired and says so. It must stay off the public site until wired, and must not promise a price or date.

## Mobile first, and desktop hero size (owner, 2026-12-07)
- Design and check phones first. Desktop is the secondary layout.
- Desktop hero tile is 30% smaller than before: scale `.74` (was `1.06`) in `frame()`. Mobile fit formula unchanged.

## Clear back fix, approved 2026-12-07 (changes CODE values in the tile spec)
- `glassEdge`: clear-layer side walls only. `attenuationDistance` 8, `envMapIntensity` .26. Cause of the white edge was the side wall mirroring the bright studio panels.
- `reverse` cap `attenuationDistance` 17.5 (light crosses the layer twice).
- Bronze stripe texture amplitudes 8/4 lowered to 3/1.5.
- New: the mark shades the bronze below it (`otto-underlay-mark-shadow-v1`, 38% max, offset along the light, back face only).
- Geometry, artwork, lighting, engraving depths and motion untouched.
- 2026-12-07, owner: "I just want a stable, realistic, smooth 3D render like fragment.im's hero." Free hand on method. Target look = owner's phone screenshots of the earlier build: satin mid-tone bronze, amber glass edge, crisp mark.
- Bronze base roughness .32 to .62 (satin). This removed the clipping at full reverse without touching lights.
- WebGL context loss: status message, then reload on restore (`tools/qa/context-loss.cjs`).

## Amber back and warm site pass, owner-approved 2026-12-07
- Owner chose AMBER for the back layer over the locked "warm clear". Geometry unchanged: three equal layers, thin bronze coating, no fourth layer (my reading of a one-word answer; the owner's concept renders also show a separate copper plate, which was NOT adopted).
- Code: `glass` attenuation `#eb9a45` / 20, `glassEdge` 8 plus emissive `#a8500f` .3, `reverse` 15. Spec doc, RFQ, CLAUDE.md and chart updated.
- Fixed 2026-12-07 (tile-render loop, round 1): the macro "reverse" still in section 03 read dark red-brown. Cause found by capture: the still's key light at (40,48,38) sat far from the mirror direction of the camera off the back face, so the satin bronze (metalness 1) returned almost no light; the vertical stripes were the bronze brush texture seen in that dim light, not shadow acne. Changes are in `vignette-v4/product-details.js`, reverse shot only; the hero, `index.html` and the shared glass, glassEdge, reverse and bronze materials are untouched.
  - Key light position (40,48,38) to (-26,17,67), which is the camera mirror direction (-18,12,47) kept at about the old distance.
  - Key light intensity 3.0 to 1.7 (at 3.0 the mark floor and face centre went toward cream; 1.9 was still paler than the hero).
  - Bronze coating mesh on the cloned tile: receiveShadow true to false. With the key aimed correctly the double-sided coating still shadowed itself (bias -.000055, normalBias .009 unchanged) and the face read about 20 levels darker. Per-mesh flag only.
  - Tile scale 1 to .74 (the desktop hero scale), so the path through the amber matches the hero. Measured effect is small (slightly less saturated than at scale 1). Framing kept by scaling the set-up: camera (18,-12,47) to (13.32,-8.88,34.78); look-at (0,0,4) to (0,0,2.96); floor -7 to -5.18.
  - Unchanged: fov 35, tile rotation, rim 1.5, fill .85, ambient .12, shadow bias and normalBias, shadow camera extent 40, exposure, environment.
  - The specification's section 9 table row for the reverse still (camera (18,-12,47), look-at (0,0,4)) is superseded by this entry. The specification file itself was not edited.
  - Checked in Chromium with software WebGL at 390 and 1440 only. Nothing is claimed about real iPhones.
- Changed 2026-12-07 (tile-render loop, reverse frame and mark, rounds 1 to 3): a rectangular frame showed on the back face about 2 mm inside the edge, and the blind mark had dotted, stepped edges. All changes are in `vignette-v4/index.html` and reach the reverse only through new parameters; the ivory face path, `glass`, `glassEdge`, `reverse`, `bronze`, grooveDepth .55, grooveFillet .125, the .64 mark scale, the .045 mesh step and the 18 cavity samples are unchanged. `product-details.js` is untouched.
  - Causes found by capture (throwaway copies outside the repo, switched by URL flags):
    - Frame, part 1: the material seam at `perimeter(-T/2)`. Giving `glassEdge` the cap's values for one capture removed the tone step in the stills.
    - Frame, part 2 (hero): the environment reflection. With `envMapIntensity` 0 on the cap and the rear bevel the straight step at the bottom and the light line at the side went. The flat face mirrors a studio panel as an even veil; the bevel normal turns away inside the first .5 mm, so the veil ended in a line exactly on the seam (a tinted capture put the line on the seam). The round 1 note that blamed refraction thickness was wrong: with thickness near 0 the bevel only lost its absorption and the top and left bevels showed the dark background.
    - Dark specks on the seam: T-junctions where the 4-vertex ring hole met several hundred grid edge vertices.
    - Dark specks and saw-teeth on the mark walls: steep wall normals (slope up to 4.4) in the transmission term. They stayed with the cut shader off and went when the shading tilt was capped.
    - Stair-stepped shadow on the walls: the cut shader's shadow march. It thresholds over .06 mm of depth, far under a pixel, and it samples the height texture inside a loop, where the automatic mip choice is undefined.
    - White dotted outline on the lip (round 1 side effect): Three widens roughness by the screen-space change of the shading normal; at the rim that blurred the transmitted bronze. A second, fainter set of light dots was the key light's specular lobe (roughness .075) crossing the rim shoulder in under a pixel: they went with specular off.
    - Notches that sit in the same places in the baseline, in round 1 and with four times the march samples: the mark artwork itself. `art.mark` is a polygon traced on a 212-unit integer grid (the supplied PNG is 212 px), so its outline has one-unit jogs, about .067 mm each, or 1 to 1.5 px in these captures. The 1280 px map shows the same jogs before any distance field is built.
  - Rear shell side material: `glassEdge` to a new clone `glassBevel` (own `onBeforeCompile`, throws if a shader anchor is missing, cache key `otto-rear-bevel-blend-v4`, was `-v3` in round 2), used only by the rear shell in `tile()`. Blend factor, round 3: smoothstep(0,1,-normal.z) of the object normal times facing, where facing = smoothstep(.25,.6, flat face normal against the view direction). Rounds 1 and 2 had no facing term in the blend factor. It is 1 at the cap seam when the back faces the camera, 0 on the vertical wall and 0 whenever the tile is edge-on or shows its front. Across the bevel at full blend: attenuationDistance 8 to 15, envMapIntensity .26 to .87, clearcoat .12 to .22, emissive `#a8500f` .3 to 0, roughness .065 to 19/255 (about .075, the cap's flat value), clearcoatRoughness .095 to 19/255. On the vertical wall, and everywhere when edge-on, every value is the old `glassEdge` value.
  - Rear bevel reflection normal (same clone). Round 2: every reflection (direct and environment, base and clearcoat) used normalize(mix(true normal, flat face normal, blend factor x facing)). Round 3: only the environment lookups in `lights_fragment_maps` use normalize(mix(true normal, flat face normal, blend factor)); direct specular from the lights is back on the true bevel normal, and refraction always was. Cause found by capture: the round 2 eased normal spread the key light over the top and right bevels as a pale and a white band. This is a render-only shading approximation, not geometry: no vertex moved.
  - Rear bevel geometric roughness (round 3, same clone): Three adds the screen-space turn of the normal to roughness (about +.024 at 1440 on this bevel, 0 on the flat cap). That jump at the seam drew a faint light line along the top seam. Now multiplied by (1 - blend factor): 0 at the seam like the cap, the stock value on the wall. A wider lobe on the bevel (roughness raised to sqrt(1.5 x normal turn per pixel)) was tried for one capture and dropped: it drew light lines along the top, left and right seams.
  - Round 2 regression, fixed in round 3: the value blend had no facing term, so at hero p .9 (tile edge-on) the rear bevel lost its emissive and went black, about (13,9,13), against the baseline (83,27,8). The round 2 sentence here that said p .9 matched the baseline was wrong. Measured after the round 3 fix, whole frame against the baseline: 390 p .9 differs in 46 px (max 43 levels, all inside x 118 to 171, the amber strip); the test pixels at y 450, x 123 to 128 are identical to the baseline, (83,27,8). At 1440 the test pixels at y 300, x 710 to 716 are within 1 level of the baseline; the whole 1440 frame cannot be pixel-compared because of the idle float. 390 hero p0 and p .55, and the engraving and profile stills at both widths, are now pixel-identical to the baseline (0 px).
  - Reverse cap ring: `THREE.ShapeGeometry` with a 4-vertex hole to a strip welded to the grid's own boundary vertices (`recessedCap(..., weld=true)`). Same outline, same .065 margin. Cap vertex count 248512 to 248508 (the four separate hole corners are gone). Mesh step .045 unchanged.
  - Reverse cap quad split: always the same diagonal to the diagonal with the smaller height difference (same `weld` flag).
  - Reverse distance field (`cutProfile(..., subpixel=true)`): seed from a hard `coverage >= .5` step (0 or far) to `coverage - .5` pixels for every pixel under .999 coverage; chamfer neighbours 1 and sqrt 2 to 1, sqrt 2 and sqrt 5 (knight moves); distance offset `field - .5` to `field`. This supersedes the threshold wording in specification 5.2 for the reverse mark only. The specification file was not edited.
  - Reverse cap shading (`cavityMaterial(..., fillet=grooveFillet)`, cache key suffix `-footprint`), round 2 values; the round 1 version (suffix `-pixel-normal`, slope mapped by cover/(1-cover+cover/4.4)) is replaced:
    - Pixel footprint: the screen derivatives of the face UV, each axis held to 4 times the smaller one (a jump where the lip hides the wall), used for every height lookup through `textureGrad`. Before: implicit mip choice, undefined inside the march loop.
    - Shading normal: interpolated vertex normal to a per-fragment normal from the same height texture. Slope is a central difference over plus and minus one footprint (never under one texel). Slope magnitude m becomes .9*tanh(m/.9) (`uCutTilt` .9, a tilt of at most 42 degrees; the wall's true slope is 4.4). A normal facing away from the eye is bent back to dot(normal,eye)=.05.
    - `nonPerturbedNormal`: the shading normal (round 1) to the flat face normal, so Three adds no geometric roughness on the cap.
    - Shadow march threshold: smoothstep(.025,.085) to smoothstep(.025,.025+soft), soft = clamp(4.4 x footprint in mm, .06, .34), 4.4 being grooveDepth/grooveFillet. Sample count 18 and step rule unchanged. Darkening factors .62 and .32 unchanged. The shadow is softer and lighter at small sizes than the baseline.
    - Specular antialiasing: where the filtered slope is above 0, roughness and clearcoatRoughness rise to .5 through smoothstep(0,.015,slope). The transmitted bronze keeps the unwidened roughness (`transmission_fragment` patched, throws if the anchor is missing).
    - The relief mesh, its depth and its outline stay. This is not a normal map standing in for relief, but capping the shading tilt is a judgement call against specification 5.2 and needs the reviewer's eye.
  - Tried and dropped: analytic vertex normals from the height field (stipple stayed); mean slope without the cover mapping (black dots, worse); four-tap mean normal (worse); 72 march samples instead of 18 (notches unchanged); a mip floor of one artwork unit on the height lookups (weaker shadow, notches stayed, more light dots); blending transmission thickness across the bevel (not the cause, see above).
  - Not cleared: in the section 03 still at 1440 the shadowed walls still show short notches, and a few single light pixels remain on the rim in the hero and the still. The notches follow the one-unit jogs of the traced mark. A throwaway capture with the mark coverage blurred by 2 and by 4 map pixels softened them and visibly rounded the triangle and bar corners, so it was not kept: it is the blur the plan rules out. Clearing this needs the mark as true vector curves or the owner's leave to regularise the traced outline.
  - Not cleared, frame (round 3; wording corrected 2026-12-07, the first version understated it): in the hero at p 1 the right seam, the side facing the key light, is not clean at either width and shows at 1x. 390: a white hairline from about (222,298) to (240,380), at y 340 x 232 to 233 = (241,195,144), (242,212,182) against the face (241,186,125), plus a soft tone step inside the right bevel at x 243 to 245. 1440: a white hairline on the right seam, and the face highlight ends in a tone step on that seam, y 260 x 869 (244,222,200) to x 873 (244,192,129). The builder read it as the key light's direct specular on the first degrees of the rounded edge. The bands on the top, left and bottom are gone, and both section 03 stills show no frame. Widening it (round 2 eased normal, or a wider lobe) turns it into a band.
  - Needs the owner (mark): the remaining notches cannot be removed without changing or regularising the approved mark outline. No mark code was changed in round 3.
  - Checked in Chromium with software WebGL at 390 and 1440 only. Nothing is claimed about real iPhones.
- Tried and put back 2026-12-07 (tile-render loop, every tile view, rounds 1 to 3): the owner asked for the realism work everywhere tiles show and for recessed artwork on the box tiles. Outcome: no site code changed. `vignette-v4/index.html`, `packaging.js` and `product-details.js` equal commit 8566f6e (`git diff --quiet HEAD -- vignette-v4` exits 0). The only file kept is `loops/checks/site_check.js`, which now reports render seconds per still (`stillSeconds`).
  - Box faces stay flat. The 80 shown tiles (32 designs) keep the 192 px flat print of the approved SVG on the plain ivory cap (`geos[0]`, group 2). This is the fallback the goal allows, taken for colour, not for the timeout: the recessed caps rendered in about 19 s against a 200 s limit.
  - CODE values tried in rounds 1 and 2 and all returned to their old values in round 3: face() mesh step `detail===1024?.045:.085` (a detail 256 row at step .2 was added and removed; specification table lines 201 to 203 never edited); face() third argument for the SVG source (removed); `releaseFace(name,detail)` helper (removed, nothing uses detail 256 now); box face source, flat print to `face(name,256)` cap and paint as instanced meshes (back to the flat print); box-only `keepPaint` shading, flat normal and no groove multiply (removed); `data-packaging-faces` attribute (removed).
  - Why. Round 1, face(name,256) used unchanged: thin strokes went dark in the box (outline Crak pips, Red and Green Dragon frames). Round 2, with box-only flat shading: the dark went, but the Red Dragon frame stayed paler than 8566f6e. Pixels with red minus blue over 60 in the Red Dragon row at 1440 (x 312 to 400, y 258 to 302): baseline 108, round 1 44, round 2 66; over 50: 222, 175, 182. Right pack at 390 (x 166 to 262, y 110 to 180), over 60: 165 to 135. Green Dragon frames lost their green, and Crak numerals and outline pips were slightly thinner. No box tile showed recess or gloss at any zoom: a tile is about 22 px wide there, so the .43 mm recess is under a pixel. The caps cost colour and render time for no visible gain, and no view may end worse than 8566f6e.
  - Round 3 measured after the restore: the same three counts read 108, 222 and 165, equal to baseline, and `cmp` reports 390 and 1440 `still-package-open.png` identical to the baseline capture.
  - Open box render time, software WebGL, site check `stillSeconds`: 7.4 s at 390 and 7.3 s at 1440 with the flat print (round 3); 18.7 s and 17.8 s with the recessed caps (round 2). Scroll to rendered, measured in round 2: 11.6 s and 13.4 s at 8566f6e against 21.4 s and 23.0 s with the caps.
  - No light value moved. 5x5 means of flat ivory in the baseline captures: hero p0 (225,211,191) at 390 and (222,208,187) at 1440; The Set at p 1.4 (213,196,172) on a tile half in the wash; engraving still (220,202,177); family still (216,200,179); open box (219,206,187) at 390 and (224,211,192) at 1440. Navy side: hero (26,20,35), Set (19,16,31), engraving (15,15,26), profile (3,3,17). Amber side seen edge-on: hero p .9 (83,27,8), profile still (81,24,6), Set (92,37,23). None is clearly darker, flatter or another hue than the hero, so `setWash`, the still lights and the box lights (key 2.5, fill .85, ambient .3, normalBias .04) stay as they were.
  - Compared with `cmp` against the baseline captures of 8566f6e, round 3: identical for 390 hero p 0, .55, .9 and 1, and at 390 and 1440 for the engraving, profile, reverse, package-closed, package-covered and package-open stills. Files that differ with no code difference: the family still and the 390 Set frames at p 1.4 and 1.8 (random faces, `Math.random()`), the 1440 hero frames (idle float), and section screenshots that contain one of those.
  - Not cleared: the box tiles do not show recessed, glossy paint, and cannot at the present box camera; a closer box view would need the owner. The engraving still has a lighter band along its top and bottom edge at 390, present in the baseline. At 1440 a fan tile passes under the logo at p 1.4, as in the baseline. The hero right seam and the mark notches above are unchanged.
  - Checked in Chromium with software WebGL at 390 and 1440 only. Nothing is claimed about real iPhones.
- Hero cloth folds recoloured from violet to navy (red channel no longer above green).
- Site pass: light grounds lead (03 ivory, 04 tan, 07 ivory, 08 tan); navy only for hero, box section and footer; 06 forest green. One Cormorant heading system. Dimensions now appear only in the hero bar and section 07, with inches. FAQ "dimensions" replaced by "What is in the set?".
- New brand patterns: windowpane (32 mm module) and herringbone (6 mm), files in `docs/packaging/patterns/`. On the site: windowpane rug in the new section 06 illustration, herringbone strip above the footer. The 06 illustration is new artwork drawn in code, pending owner sign-off.
- Premium packaging quote ceiling: `docs/packaging/premium-spec.md` (17 priced lines with fallbacks). Revision 5 sizes unchanged. The 3D box renders do not show the premium finishes.
- Changed 2026-12-07 (page-build loop, rounds 1 and 2): walnut tabletop under the three box stills in 05. It was also tried on the family still in 04 and put back, because at 1440 the grain enlarges into soft even stripes (the shared map is 0.375 mm per pixel and the family camera magnifies it 5 to 9 times). Section 04 is at its earlier values: ground `#594334`, roughness .89, background `#594334`, placeholder `#4a382b`. All code is in `vignette-v4/product-details.js`. `index.html` and `packaging.js` are unchanged. The table is a render ground only: no table, tray or walnut item comes with the set and the page does not say one does.
  - Ground material, `package-closed`, `package-covered`, `package-open`: flat colour `#cbb89c`, roughness .89, metalness 0, to a `MeshStandardMaterial` with `map` (walnut colour), `roughnessMap` and `bumpMap` (walnut relief), roughness .68, bumpScale .1, metalness 0.
  - `studio.background`: the three box stills `#cbb89c` to `#78523a` (the walnut's mean tone, `WALNUT.tone`).
  - Ground plane: tile shots 480 x 480 unchanged; box shots 2000 x 2000 to 6000 x 6000, so no table edge is in frame. The baseline `package-closed` showed the plane's far edge as a pale band at the top.
  - Maps: two 1024 x 1024 canvases drawn in code by `drawWalnut()` from a fixed-seed generator (seed 977, no `Math.random`, no image file). Colour map is sRGB. Relief map: red channel is height for the bump, green channel is roughness. Both `RepeatWrapping`, mipmaps on, `LinearMipmapLinearFilter`, anisotropy `renderer.capabilities.getMaxAnisotropy()`.
  - Scale: one map tile is 768 mm along the grain and 384 mm across it, with four boards 104, 88, 100 and 92 mm wide. `repeat` is plane size divided by those (6000 plane: 7.8125 x 15.625) and `offset` is (.2 - repeat.x/2, .63 - repeat.y/2), which pins the grain to the scene origin, so the three box stills show one table at one scale.
  - Textures are built once on the first box still and shared by all three; they are not rebuilt or leaked per capture. The ground geometry and material are disposed after each capture as before.
  - Placeholder colour before a still renders: no change. `#presentation .product-shot` stays `#1a2137`: the walnut tone was tried there and put back, because on phones the closed-box canvas is letterboxed inside a 4:3 frame and the bands showed as flat brown strips above and below the wood. The navy bands sit in the navy section as they did before.
  - Unchanged: the `family` still (flat `#594334`) and the `engraving`, `profile` and `reverse` stills (flat `#cbb89c`), every light, shadow bias, shadow camera extent and far value, exposure, environment, camera, the 9-sample and 5-sample soft-shadow loops, tile materials, tile and box sizes, the hero.
  - This entry supersedes the packaging ground values in specification section 9 (surface colour `#cbb89c`, roughness .89, plane 2000). The specification file itself was not edited.
  - Not cleared: section 04 has no walnut, so 04 and 05 do not yet show the same table; a walnut for the family still needs its own fine detail at that scale (irregular line spacing, no 2-pixel-period term) and a fresh 1440 judgment. The box's cast shadow has less contrast on the wood than it had on the tan. The box still reads near-black, not navy. The closed-box still is still letterboxed on phones. Render time for the open box went up by about a tenth (10.2 s in a run where the unchanged engraving still took 14.8 s; the baseline run had 8.5 s against 13.4 s). Owner sign-off on the walnut look is still needed.
  - Checked in Chromium with software WebGL at 390 and 1440 only. Nothing is claimed about real iPhones.

## Mood targets allowed, owner 2026-12-07
- Owner: "Loosen the rule: use my concept renders as mood targets." The three renders are in `handoff/reference/mood/`. Scope is look only: light, colour, gloss, mood. Not geometry, not the separate copper plate, not the mark's shape. Details and the owner's verdicts live in `memory/taste.md`, which every loop reviewer reads.

### Changed 2026-12-07 (owner request with preview comments): visible bronze plate and frosted amber
Owner: "The amber tile material is missing the thin bronze underlay... add this... everywhere. A slight frosted look to the amber acrylic."
| Value | Old | New |
|---|---|---|
| Underlay shape | flat sheet, full outline, no thickness | plate 0.3 mm (0.012 in) thick, pulled in 0.8 mm (0.031 in) from the edge, set into the underside of the amber layer |
| Bronze colour / roughness / envMapIntensity | #ac7352 / .62 / .68 | #b87a52 / .46 / .9, stronger brushed grain |
| Amber back face roughness (frost) | .075 flat, +.105 in the groove | .22 flat, +.08 in the groove |
| Exploded view | plate moves with amber | plate lifts 1.8 mm off the amber at full explode |
| Engraving still camera | (17,-11,57) | (10,-9,34), macro |
| Still canvases | object-fit contain (bands) | cover; package-closed canvas 800 x 600 |
| Footer weave | 24 px tile clipped at its top edge, strip height varied | tile repeats cleanly, strip 48 px |
Overall tile stays 22.225 x 31.75 x 14 mm with three equal layers; the plate sits inside the amber layer. Plate thickness, inset and how it is made (foil, PVD or sheet) are render choices, not factory specs: ask the factory.
Checked in Chromium with software WebGL at 390 and 1440, three capture rounds. Not cleared: bronze reads dark brown from the front in the exploded view; bright spot on the bronze in the reverse still; not seen on a real iPhone.

#### Changed 2026-12-07 (tile-render loop, rounds 1 to 3): brushed bronze, frost, seam and reverse still
Files: `vignette-v4/index.html` and the `reverse` branch of `vignette-v4/product-details.js`. Baseline for every comparison is HEAD cc421d2, exported with `git archive` and captured to `loops/.out/head/`. Locked values, `glass`, `glassEdge`, `lightHero()`, `frame()`, plate inset .8 and thickness .3, bronze colour `#b87a52`, the mark artwork and the reverse cap geometry (`recessedCap`, step .045, depth .55, fillet .125) are unchanged.

Causes found by capture (throwaway copies outside the repo, 390 hero p 1 first):
- Right seam hairline: the key light's direct highlight on the rear bevel. Gone with the key off and with specular off; unchanged with the environment off, the plate hidden, the cap hidden, and frost .075 (thinner only).
- Cream back face at 1440 hero p 1 and the cream patch in the still: the frosted face's own highlight (veil), not the bronze.
- Round 1's dark line on the top seam (round 2): the halved seen-through roughness on the cap (removed altogether in round 3). At half, the dark ground beyond the plate edge is no longer blurred into the face, so the face stays bright up to the seam and the bevel beside it reads as a hard dark band. With the full value back, 390 column x 140 steps 20 levels at most (round 1: 39; HEAD: 17). `bevelSeam` off, or the cap back at specular 1 and clearcoat .22, changed the step by under 10 levels.

| Value | HEAD cc421d2 | Now |
|---|---|---|
| Bronze grain canvas | 170 + two sines + column noise x 28 | the same plus 8 x (streak 4.6 texels wide + .8 x streak 8.3 + .7 x streak 16), about 0.4, 0.7 and 1.4 mm, each fading along its length (round 1 used 16, round 2 used 12) |
| Bronze, side facing the navy | metalness 1 | metalness .6 on `gl_FrontFacing` only; the side seen through the amber stays 1 |
| Bronze cache key | `otto-underlay-mark-shadow-v1` | `-v2` |
| `reverse.specularIntensity` | 1 (default) | .25 |
| `reverse.clearcoat` | .22 | .1 |
| Cap flat roughness (frost) | .22, +.08 in the groove | unchanged |
| Seen-through roughness on the cap | equal to the surface roughness (.22 flat) | unchanged (round 2 halved it away from the face's edge; round 3 took that out, see below) |
| Cavity cache key suffix (reverse) | `-footprint` | unchanged; `cavityMaterial` has no diff against HEAD |
| Cap shading normal | per fragment from the height texture | unchanged |
| `glassBevel` cache key | `otto-rear-bevel-blend-v4` | `-v5` |
| `glassBevel` direct light | true bevel normal everywhere | blend factor smoothstep(.75,1,-normal.z) x facing: at the seam the lights' highlight is the face's own (flat normal, x `uBevelSpecular` .25), on the true normal from 41 degrees round the edge. Multiplied by the new shared uniform `bevelSeamMix`: 1 in the hero, 0 while a still renders |
| `uBevelEnv` | .87 | .87 x .25 (follows the cap) |
| `uBevelClearcoat`, `uBevelRoughness` | .22, 56/255 | .1 (follows `reverse.clearcoat`), 56/255 unchanged |
| Reverse still key position | (-26,17,67), on the mirror direction | (-23,16,68), about 2.6 degrees off it toward the lower right of the frame (round 1 used (-34,18,63), 7.2 degrees) |
| Reverse still area-light spread | 6 | 12 (other stills unchanged) |
| Reverse still key intensity | 1.7 | unchanged |
| `bevelSeamMix` in the stills | not present | `product-details.js` sets it to 0 for every still and restores it after, beside `cutSpotMix` and `setWashMix`. No material is written |

Tried and removed, not in the working tree:
- Round 1 built the reverse cap as a Delaunay mesh from the `art.mark` path (`markCap()`, 13352 vertices, mesh normals). Removed in round 2: it left three single grey pixels in the 1440 hero ((844,331), (689,373), (772,376)), the mark read as a flat darker band with one soft wall, and the notches stayed because they are in the outline. The cap is HEAD's height grid again, so the mark's shape, size, position and wall shading code equal HEAD.
- Full specular on the cut walls only (round 2, copy): drew a thin white outline round the whole mark in the still. Not kept.
- Rear shell rows by equal arc angle, and moving the hero key at full reverse (round 1, copy): neither removed the seam line.
- Still key at (-34,18,63): right half of the back face dark red-brown, (145,83,46) at (620,500). At (-30,17.5,65), (-28,17,66) and (-26,17,67) with spread 12 the lower right stayed at or under (182,118,76); at (-26,17,67) with spread 6 the glare came back (342 pixels with blue over 200).

Round 3, what changed and why:
- Seen-through roughness split removed. It was the main source of the stripes in the macro still: detrended row y 520, x 240 to 559 of the reverse canvas (cubic fit removed), std and peak to peak: HEAD 1.14 and 7.3; round 2 2.33 and 13.0; streak gain 8 with the split 2.10 and 11.2; gain 0 with the split 2.03 and 14.3; gain 8 without the split 1.56 and 7.1 (kept); gain 12 without the split 1.87 and 9.0. In the hero the split mattered less than the gain: `390-hero-p1.png` row y 560, x 120 to 259: HEAD .51, round 2 .84, now .72; `1440-hero-p1.png` row y 240, x 680 to 839: HEAD .35, now .58. The frost is HEAD's again: one roughness (.22, +.08 in the groove) for the surface highlight and for what is seen through it.
- `bevelSeamMix`: the dark left and top bevel band in the still was the bevel's own highlight line, which the seam blend removes. With the blend off in the stills the line is back: row y 300, x 203, 206, 209, 212, 215 now (116,69,45), (138,96,63), (105,72,49), (119,87,62), (101,60,44); round 2 (104,62,44), (90,59,44), (95,66,47), (113,80,56), (98,59,44); HEAD (152,102,70), (160,118,82), (128,93,66), (151,122,99), (149,114,93). The hero keeps the blend, so the right seam stays clean.
- `uBevelEnv` stays .87 x .25. The reviewer's fix (.87) was captured in the working tree and put back: in `390-hero-p1.png` it drew a pale band along the bottom and right seams with a straight inner edge (column x 200, y 599 to 602: 159 to 170 where round 2 ran 159 to 156; row y 560, x 294 to 297: 152 to 158), and lifted the still's band by only 14 levels at x 203.

Tried in round 3 and not kept (throwaway copy, 390): full specular and clearcoat .22 on the cut walls only (wall range 60 to 67 and 51 to 53, but a thin pale outline round the whole mark); an environment lift in the middle of the bevel, .33 and .6 (no change at the sampled pixels); still key back at (-26,17,67) with spread 12 (band +12, lower right of the face (182,118,76)); spread 8 (cream returns: mark floor (246,207,159), peak (252,224,182)); seam blend narrowed to the first 26 or 18 degrees for the hero too (hairline returns on the right seam, blue +9 to +18 and +25 to +31 at 390 y 310 to 370).

Supersedes, for the reverse only (the specification file is not edited): the bronze texture formula and the `reverse` clearcoat in 4.3 and 4.4, and the reverse still key in section 9. Section 5.2 and the .045 reverse mesh step in 5.1 stand again, since the mesh cap was removed. The "per-mesh flags only" rule for the stills now has one named exception: the stills set the shared uniform `bevelSeamMix` to 0 and restore it, as they already do for `cutSpotMix` and `setWashMix`. Memory lines superseded: `bronze.roughness=.62` and `uBevelRoughness` 19/255 (owner's table above), `glassBevel` cache key v4, the old reverse still key values (-26,17,67) and spread 6. The 248508 vertex count holds again. `lightHero()` is not changed.

Departure from the plan, stated: the plan asked for the cap to be built from the mark's path with mesh normals. It was built, measured and taken out (above). The seam fix is a blend of two highlight evaluations on the bevel, not geometry, a frost fade or a `lightHero` term.

Measured in round 3, working tree against `loops/.out/head/` (5x5 means unless a row or column is given; widened site check exit 0, pass true, overflow 0, no failed stills, no errors at 390 and 1440):
- Right seam, `390-hero-p1.png` y 340, x 226 to 247: largest one-pixel step (mean of three channels) 16.7 at HEAD, 1.0 now. `1440-hero-p1.png` y 260, x 862 to 889: 6.7 at HEAD, 1.3 now.
- Other sides at 390 hero p 1, largest one-pixel step: column x 140, y 325 to 399: HEAD 15.3, now 20.3 (as round 2); column x 200, y 560 to 611 (bottom): .7 and 3.0; row y 420, x 96 to 139: 25.3 and 25.0; row y 500, x 112 to 149: 25.0 and 25.0.
- Hero p .9: test pixels identical at 390 (y 450, x 123 to 128) and at 1440 (y 300, x 710 to 716); whole 390 frame differs in 1706 px, max 20 levels, all inside x 118 to 173.
- Plate at p .55: 1440 (960,480) (49,16,6) to (122,59,28); 390 (250,500) (58,22,9) to (128,63,31), (260,540) (45,15,5) to (119,57,27).
- Reverse still canvas, identical at both widths (800 x 600). Back face, x 240 to 600, y 100 to 560: highest blue 219 at HEAD, 134 now, no pixel over 200. 126 pixels over 200 remain, all on the left bevel's highlight line (x 195 to 200, y 121 to 208); HEAD has 147 there. Mark floor (420,290) (250,233,212) to (230,173,120). Face: (250,200) (224,156,99), (250,400) (224,157,100), (500,150) (212,156,104), (560,250) (219,165,115), (600,350) (225,166,106), (620,500) (195,130,82), (560,560) (194,131,82). HEAD at the last two: (204,130,70), (203,133,80).
- Mark wall range in the still (mean of three channels): row y 300, x 240 to 300: HEAD 80.3, round 2 60.0, now 57.3; row y 330, x 360 to 520: 71.3, 51.3, 51.0. Row y 300 at HEAD runs face (244,194,134), wall (211,132,69), floor (248,215,175); now face (230,162,98), wall (196,108,48), floor (228,167,111). The wall is as far under the face as at HEAD (33 and 34 red); the lost range is the cream floor, which was the glare.
- `cmp` identical to HEAD: 390 hero p 0; engraving, profile, package-closed and package-covered canvases at both widths; 390 family canvas. 1440 family canvas differs in 1 px (8 levels); package-open in 5 px (9 levels) at both widths. 390 hero p .55 differs in 8685 px (the plate, x 158 to 322, max 77 levels). 390 hero p 1.4 differs because the fan's faces are random per load.
- Reverse still render time 23.2 s at 390 and 20.3 s at 1440.

Not cleared:
- Mark: the walls are notched where the trace has one-unit jogs (0.067 mm, about 1 px), in both reverse stills at 3x and faintly in the heroes, as at HEAD. Shader passes (three rounds) and a mesh built from the path (round 1) did not remove them: they are the outline itself. No mark code changed in round 3. Needs the owner: a true vector file of the mark, or leave to refit the outline within half a trace unit (0.034 mm).
- The mark in the reverse still has a smaller wall range than at HEAD (57 against 80, 51 against 71, rows above). The shadowed wall is as deep as at HEAD; the floor is no longer cream and the lip no longer catches the key, so it reads as a quieter cut. Stripes through it are back near HEAD (peak to peak 7.1 against 7.3, std 1.56 against 1.14).
- Reverse still, left and top bevel band: the highlight line is back, but the band is still up to 36 levels under HEAD at x 203 and 212 (figures above), because the face beside it no longer glares. The lower right of the face, (620,500) and (560,560), sits at the bottom of the hero p 1 family: green 130 and 131, blue 82, against a floor of (190,132,83).
- Top seam at 390 hero p 1, column x 140, steps 5 levels more than HEAD. No line shows at 1x.
- 1440 hero p 1 still has a pale patch at the upper right of the back, (255,243,223) at (850,200), HEAD (255,242,219).
- Brush streak strength (8) is a judgement call against specification 4.3. In the hero the lines are faint at 1x (std .72 against .51 at 390).
- Checked in Chromium with software WebGL at 390 and 1440 only. Nothing is claimed about real iPhones.

### Changed 2026-12-07 (owner): heading typeface and load order
- Headings (h1 and all h2) are Poiret One. Owner first chose Young Serif, then replaced it the same hour with Poiret One. Body serif stays Cormorant, labels and UI stay Jost. Claude's note to the owner: Poiret One is Art Deco, thin, and has one weight; watch it on a real phone in daylight.
- The Set (seven more tiles) now builds about a second after the hero is ready, with a frame between tiles, and its shaders and textures are warmed off screen. Before, it all started at p > .35, mid-scroll. Measured in Chromium at 390: blocking after the scroll went from 763 ms plus seven tasks of about 100 ms to one task (the frame itself). Not yet confirmed on the owner's iPhone.
- Owner answers: pouch fabric is tweed; the section 04 flat lay shows one of each design.

### Changed 2026-12-07 (page-build loop, owner comment 2): section 04 is a flat lay of the set on the walnut table
Owner: "the section 04 flat lay shows one of each design", on the same table as the box.
| Value | Old | New |
|---|---|---|
| Still `family` | 8 tiles, one per family, 4 x 2, recessed caps, from the hero's fan | 50 tiles, one of each non-blank name in `packManifest`, face up, flat print of the approved SVG |
| Layout over 700 px | 4 x 2, pitch 23.6 x 33.1 | 9 x 6, one family per row, pitch 24.5 x 34: Craks, Bams, Dots, then four Winds, gap, Red, Green, gap, Soap, then Flowers 1 to 8 and Jokers 1 to 8 centred |
| Layout at 700 px and under | same 4 x 2 | the transpose, 6 x 9, one family per column, pitch 23.8 x 34 |
| Canvas | 800 x 600 | 1600 x 1120 wide, 1000 x 2060 tall, set at capture time from `matchMedia('(max-width:700px)')`; redrawn when that query changes |
| CSS shape, `#system .product-shot` | 4/3 | 10/7, and 50/103 inside the phone block |
| Placeholder colour | `#4a382b` | `#78523a` (walnut tone) |
| Camera | (8,-20,139), fov 35 | overhead, fov 35, leaned .1 rad wide and .04 rad tall, aim and distance stepped until the grid is centred with 13 mm (wide) or 6 mm (tall) of wood on the tighter axis |
| Ground | flat `#594334`, roughness .89, plane 480 | walnut `map`, `roughnessMap`, `bumpMap`, roughness .68, bumpScale .1, plane 960, background `#78523a` |
| Key light | 2.5 at (40,48,38), shadow map 1024, extent 75, far 230 | 2.3 at (-120,150,220), shadow map 2048, extent from the grid, far 700, 5 samples 10 apart |
| Fill / ambient | .42 / .12 | .7 / .26 |
- The list of tiles is read at run time from `packManifest` and checked against the artwork registry: the still throws unless it finds exactly 50 names with artwork. No list of names is written in `product-details.js`. The canvas reports `data-designs="50"`.
- Flat print, not recessed caps, and on purpose: 50 recessed caps would add about 50 cap meshes and 250 canvas textures to the renderer the hero shares, and recessed caps went pale twice at small size (`loops/memory/tile-render.md`). The print is the box's own, now `printFace(svg,width)` exported from `packaging.js` (the box calls it with 192, the flat lay with 320). `loadArtwork` is exported too. Nothing else in `packaging.js` changed.
- Shell materials are the hero's own (ivory, navy, amber, bronze plate), used as they are. The 50 face materials, 50 face textures, 3 instanced meshes and the fine walnut pair are disposed after each capture.
- Fine walnut map for this still only: `drawWalnut(true)` draws 1024 x 2048 (0.1875 mm per texel across the grain) over the same 768 x 384 mm repeat, same four boards, same seed 977, same tone, same origin pin. The fibre term is rewritten in millimetres (0.75 and about 1.7 mm spacings read along a swaying line), pores are short dark dashes, and ring lines break into streaks. The 1024 maps for section 05 are drawn by the same code path as before and are unchanged.
- Caption: "One of each." with the family list. Alt text says fifty tiles, one of each, on a walnut table. The table is a render ground only; the page does not say one comes with the set.
- This entry supersedes the `family` row and the family ground colour in specification section 9. The specification file was not edited.
- Measured at 1440: wood about (127,89,64) to (138,102,77) against section 05 wood about (129,90,63); ivory face (216,202,183) to (222,209,190) against the old family ivory (216,200,179); no wood pixel above 235. Top-row tile width at 390 is about 49 CSS px. Render time 16.6 s at 390 and 14.5 s at 1440, against 25.3 and 24.7 s for the old still in the same session.
- Box stills: the canvas pixels of `package-closed`, `package-covered` and `package-open` are byte-identical to HEAD at 390 and 1440 (compared with `canvas.toDataURL`). Element screenshots of them are not byte-identical, because section 04 is now a different height and the stills below it land on different sub-pixel rows. Since round 2 `loops/checks/site_check.js` saves each still's canvas pixels as `<width>-canvas-<name>.png` and takes `--root` and `--out`, so the compare is made against an untouched HEAD export from the same session: all six other stills (`engraving`, `profile`, `reverse` and the three box stills) are byte-identical at 390 and 1440.
- Not cleared: the eight Flowers look alike and the eight Jokers look alike, because the approved SVGs for them carry the same drawing (Flower2, 5 and 8 are the same file, as are Flower1 and 7, and Joker7 and 8). On phones the wood margin is only 6 mm, so the table shows mostly in the gaps. Shadows in the empty slots show faint steps from the 5 light samples. Tile edges (navy and amber) show only on the near rows and beside the gaps. Owner sign-off on the look is still needed. The fine map costs about 2 million texels to draw on first view; not timed on a phone.
- Checked in Chromium with software WebGL at 390 and 1440 only. Nothing is claimed about real iPhones.

## Changed 2026-12-07: section 04 flat lay follows the owner's layout
Owner asked for a landscape picture with four rows: Craks 1 to 9 and Red Dragon; Bams 1 to 9 and Green Dragon; Dots 1 to 9 and Soap; North, East, West, South Wind, two Flowers, two Jokers, one blank, one tile back. This replaces the 50-tile lay and its tall phone layout. Canvas 1600 x 960 (5:3) at every width. The turned tile is the hero tile; its plate uses a copy of the bronze at metalness .55 (render choice only) because a fully metallic plate seen from straight above goes dark.

## Owner direction 2026-12-07: round table in section 06
The overhead four-seat picture moves to a round walnut table, built as a 3D render. Reason given: the Otto mark is round and a round mat may be offered later. No mat is shown or promised on the page. The owner's two table photos are for wood tone and shape only.

### Changed 2026-12-07 (page-build loop, round 1): section 06 is a 3D overhead still of a round walnut table
Built, not committed by the builder, owner has not seen it. All render code is one new branch in `vignette-v4/product-details.js` (`TABLE`, `drawRug`, `tableSetting`, the `table` flag in `capture()`); `index.html` changes are the section 06 CSS rule and markup only. Every value below hangs off the `table` flag, so the seven other stills keep their values.
| Value | Old | New |
|---|---|---|
| Section 06 picture | inline `svg.table-scene`, 640 x 640 drawing | `figure.table-shot` with `canvas.product-shot[data-shot="gathering"]`, 1200 x 1200, drawn by `product-details.js` |
| CSS | `.table-scene{display:block;width:100%;max-width:620px;height:auto;justify-self:center}` | `.table-shot{margin:0;min-width:0;width:100%;max-width:620px;justify-self:center}` and `#gathering .product-shot{aspect-ratio:1;background:#163224}` |
| Table | square, 256 of 640 units, flat `#6a3d22` with four drawn lines | round disc 1220 mm across (owner's estimate of 48 in, not a spec), 32 mm thick, top 740 mm above the floor; top face on the shared coarse walnut pair (seed 977, repeat 1220/768 by 1220/384, origin pin, roughness .68, bumpScale .1), side in `WALNUT.tone` |
| Tiles | 40 flat rectangles `#e39a4a`, each about 2.6 times real size against the table | 152 real tiles (every non-blank name in `packManifest`, read at run time; throws unless it is 8 x 19): four walls of 19 two-high stacks, backs up, pitch `fit.tileW`, wall centre lines 300 mm from the middle, corners open |
| Dice | two ivory squares | two 16 mm navy dice `#1a2137` with bronze pips `#b9805c`, pip layout and material copied from `packaging.js`, fixed faces (six and two), at (-30,12) and (26,-20) mm |
| Chairs | four drawn seats `#b5653a` | four solids `#b5653a`, roughness .82: seat 460 x 400 mm with its top 290 mm under the tabletop and 230 mm of it under the table, back rail 40 mm deep rising 190 mm |
| Rug | windowpane pattern, 128 unit module on a 256 unit table | same pattern drawn in code on a 1024 px canvas: `#ead9bd`, navy `#2a3358` squares 80/128 of the module, copper `#b0633c` lines 5/128, module 610 mm (half the table, as in the drawing), rug 2440 mm, roughness .95. The rug's edge is outside the picture |
| Camera | none | perspective, fov 35, straight down (lean 0), distance set so the table is 72% of the picture's width (`clear:.14`), near at a quarter of the distance, far past the floor |
| Light | none | key 2.15 at (-660,825,2200), shadow map 2048, extent 1100, far 3800, normalBias .5, 5 samples 25 apart; fill .7; ambient .26; background `#163224` |
- No racks, and why: the picture replaces the drawing, and the drawing shows a rug, four chairs, a table, four walls and two dice. It shows no racks, hands, coins or rods, so none were built. No mat is shown. Queue item 3 says the table size was chosen "so four racks sit square", so whether racks belong in the picture is a question for the owner (see `memory/state.md`).
- No tile is face up, so no artwork is printed in this still.
- Backs are plain amber over the real bronze plate, with no cut mark. With the 76 real reverse caps the still took 32.9 s at 390 (limit 30 s); with plain backs 8.0 s at 390 and 8.4 s at 1440. At this scale a tile is about 16 canvas px wide and the mark about 10 px. The shells are the hero's own, instanced; the 76 plates are plain meshes.
- Render-only values that are not specifications: table 1220 mm and its thickness and height, every chair and rug size, wall distance 300 mm, the dice positions, and the bronze plate copy at metalness .3 (the flat lay uses .55; at .55 the four walls read uneven, from (191,107,51) at the top wall to (162,80,35) at the bottom).
- Measured in the 1200 px canvas (same pixels at 390 and 1440): table outline 865 by 865 px, 14% of the width free on each side; wood 5 x 5 patches (130,96,73), (126,92,70), (125,89,66) against the 04/05 range (101 to 138, 66 to 102, 46 to 77); amber backs (195,111,53), (192,106,50), (184,101,51), (182,95,43); brightest pixel (227,212,189), none above 235.
- Site check `stillSeconds`, working tree, 390 then 1440: engraving 19.2 and 19.1, profile 12.6 and 9.0, reverse 23.2 and 20.4, family 17.3 and 17.9, package-closed 3.2 and 3.2, package-covered 3.1 and 3.1, package-open 10.7 and 10.4, gathering 8.0 and 8.4.
- `loops/checks/site_check.js` gained `--after id[,id]`: after the stills it screenshots the named sections again as `<width>-<id>-after-<k>.png`, because the ordinary section screenshots are taken before the queued stills finish.
- Caption: "Set for four." and "Four walls built and two dice out, shown on a round walnut table. The table and chairs are a setting, not part of the set." No measurement on the page.
- Not cleared: the owner has not seen it. The walnut figure repeated in round 1 (fixed in round 2, see below). The dice are about 11 canvas px, so about 3 px on a phone, and a tile is about 4 to 5 px wide on a phone: the walls read as amber bars, not as single tiles. No cut mark on the backs. The backs read orange amber, deeper than the drawing's `#e39a4a`. The chairs are plain solids and the rug is flat colour, louder than the wood. The table's shadow on the rug shows faint steps from the 5 light samples. Racks are not shown.
- Checked in Chromium with software WebGL at 390 and 1440 only. Nothing is claimed about real iPhones.

### Changed 2026-12-07 (page-build loop, round 2): the round table has its own walnut map
Review of round 1 failed on one point: the tabletop used the shared 768 by 384 mm walnut pair, so the same four boards and the same cathedral ovals came back every 272 canvas px down the top (correlation 0.98 between copies). Fixed in `vignette-v4/product-details.js` only. Built, not committed by the builder, owner has not seen it.
| Value | Round 1 | Round 2 |
|---|---|---|
| Tabletop map | shared coarse pair, `repeat` 1220/768 by 1220/384, origin pin | its own pair from `drawWalnut(false,true)`: 1024 x 2048 px drawn once over 1220 x 1220 mm (0.6 mm per texel across the grain), `repeat` 1 by 1, built for the one render and disposed after it |
| Boards | the four boards of the repeating tile, three times over | 13 boards, 88 to 104 mm wide as before, each with its own tone (.86 to .98), heart line, ring spacing and figure, read from the same fixed lattice (seed 977). Three are cathedral, ten straight; each figure runs once along the table's length |
| Joint between boards | 0.6 mm | 1.2 mm on this map only, so it survives as a line from this distance |
- The repeating maps for 04 and 05 are drawn by the same code and are unchanged: the 14 canvases of the seven other stills are byte-identical to a same-session b19bacb export at 390 and 1440. Still no loader, image file or `Math.random`; `seed=977` appears once.
- Measured in `1440-canvas-gathering.png` (same bytes at 390): the wood band at rows 290 to 360, cols 420 to 780 correlates 0.10 with the band 272 px down and 0.25 with the band 544 px down (0.98 before). Wood 5 x 5 patches (120,88,67), (119,86,65), (120,84,62), (113,82,62), (134,98,74), (102,72,54); wood median (121,86,65). Of 1311 patches on a 20 px grid, 94% sit inside the 04/05 range (101 to 138, 66 to 102, 46 to 77); the rest are single dark ring lines down to (91,61,44) and light streaks up to (145,107,82). Brightest pixel in the picture (227,212,189), none above 235. Amber backs unchanged: (195,111,53), (192,107,50), (184,101,51), (182,95,43).
- Site check `stillSeconds`, working tree, 390 then 1440: engraving 18.8 and 19.7, profile 12.7 and 9.2, reverse 23.8 and 21.0, family 17.8 and 18.3, package-closed 3.2 and 3.4, package-covered 3.2 and 3.1, package-open 10.7 and 11.1, gathering 8.3 and 8.8. Same-session b19bacb: 19.4 and 19.5, 12.8 and 9.1, 23.8 and 20.5, 18.1 and 18.0, 3.3 and 3.2, 3.1 and 3.1, 11.0 and 12.0.
- Not cleared: the owner has not seen it. The top reads as a planked table with a dark line at every joint, which may be more floorboard than furniture top; the board width is carried over from the 04/05 table. A few light streaks sit up to 7 levels over the 04/05 red range. The round-1 list still stands for the rest: dice about 3 px and tiles 4 to 5 px on a phone, no cut mark on the backs, backs deeper orange than the drawing, plain chairs, a rug louder than the wood, faint steps in the table's shadow, no racks.
- Checked in Chromium with software WebGL at 390 and 1440 only. Nothing is claimed about real iPhones.

### Changed 2026-12-07 (page-build loop, round 3): the wall backs read amber, apart from the chairs
Review of round 2 failed on one point: the 76 tile backs in view measured hue 22 to 24 and lightness .44 to .49, the same terracotta as the chair solids (hue 22, lightness .52) and darker. Fixed in `vignette-v4/product-details.js` only, inside the `table` branch. Built, not committed by the builder, owner has not seen it.
| Value | Round 2 | Round 3 |
|---|---|---|
| Colour of this still's copy of the bronze plate | the hero's `#b87a52` | `TABLE.plate` `#edbd7a` (render-only, no finish specification) |
| Its metalness | .3 | .3 (unchanged) |
| Key, fill, ambient | 2.15, .7, .26 | unchanged |
- The hero's bronze, amber shell and geometry are untouched: the colour is set on the clone that `tableSetting()` already made and disposes. `#f0c88a` was tried first and read a little yellow (hue 36 to 37.5 on the four walls); `#edbd7a` was kept.
- Measured in `1440-canvas-gathering.png` (same bytes at 390), 9 x 9 patches on the four walls at (600,385), (386,600), (814,600), (600,815): (223,172,95) hue 36.4 lightness .62, (221,169,90) hue 36.0 lightness .61, (216,162,87) hue 34.9 lightness .59, (215,159,80) hue 35.0 lightness .58. Four more wall patches: hue 31.2 to 33.3, lightness .53 to .58. Chairs unchanged: (200,107,57) to (209,115,62), hue 21 to 22, lightness .50 to .53. Hero amber for reference: hue 32 to 36, lightness .68 to .79; the drawing used `#e39a4a`, hue 31.
- Wood unchanged: 9 x 9 patches (119,87,66), (130,94,71), (119,85,63), (135,99,75), (122,88,67). Brightest pixel in the picture (227,212,189), none above 235.
- Site check `stillSeconds`, working tree, 390 then 1440: engraving 18.7 and 19.4, profile 12.5 and 9.4, reverse 23.6 and 19.6, family 18.5 and 17.0, package-closed 3.4 and 3.3, package-covered 3.3 and 3.1, package-open 11.1 and 10.7, gathering 9.0 and 8.6. Same-session b19bacb: 18.7 and 18.6, 12.8 and 9.4, 22.5 and 19.1, 17.4 and 17.0, 3.2 and 3.0, 3.0 and 2.9, 11.1 and 10.8. `pass` true, overflow 0, no failed still, no error, no "context lost".
- The 14 canvases of the seven other stills are byte-identical to the same-session b19bacb export; the four 390 hero frames are byte-identical too.
- Not cleared: the owner has not seen it. The backs are still darker than the hero's reverse (lightness .58 to .62 against .68 to .79) and a little more golden than the drawing's `#e39a4a`, and they get there by a plate colour that is not the bronze of the hero. The walls are a little uneven: the top and left walls are up to 8 levels lighter than the right and bottom ones. The rest of the earlier lists still stands: the top reads as planks with a line at every joint, dice about 3 px and tiles 4 to 5 px on a phone, no cut mark on the backs, plain chairs, a rug louder than the wood, faint steps in the table's shadow, no racks.
- Checked in Chromium with software WebGL at 390 and 1440 only. Nothing is claimed about real iPhones.

## Changed 2026-12-07: hero simplified (owner request)
- Opening angle: owner's chosen view (all three layers showing down the right and bottom edges). Added as an offset of pitch -.54, yaw -.27, roll -.08 at p=0 that eases out by p=.24, so the explode and reverse angles are unchanged.
- Bottom strip removed on every width: the dimensions row, Tile controls, Reset view, Flip, the tile picker and the Explore slider. Drag to rotate stays. The hero tile is always the Joker. Dimensions still appear lower on the page.
- Labels: desktop leaders are single straight horizontal lines where spacing allows. A fourth label, "Bronze underlay", points at the plate and carries no measurement (plate thickness is a render choice). Amber detail now reads "Transparent acrylic · 4.667 mm". Phone shows four short labels in a row.
- Orbit: desktop arc centre lowered from .15 to -.08 of the view height so no tile passes under the logo. Phone arc unchanged.

## Changed 2026-12-07: flat lay lighting, details row, orbit height (owner requests)
- Flat lay: straight down (tilt 0, 10 degree lens from far above). Every face is the hero's recessed cap for its SVG, not a flat print, so the engraving and paint infill read. One key light from the upper left at (-150,150,170), intensity 2.8, a single pass; rim and fill lights are off for this still, ambient .2. Renders in about 25 s in the test browser (was 17 s with flat prints).
- Details (#end): three equal 4:3 columns on desktop; engraving canvas 800 x 600. Phone keeps one column.
- Orbit, desktop: arc height is measured once per stage size so the tiles leave the left edge midway between the logo and the "02 / The Set" kicker, aimed 3% of the view higher because turned tiles hang below their centres.
