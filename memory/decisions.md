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
  - Not cleared, frame (round 3): in the hero at p 1 one thin light line, about 1 px, remains along the right seam at 390 and 1440. It is the key light's direct specular on the first degrees of the rounded edge; the baseline has the same line. The tone step and the bands on the top, left and bottom are gone, and both section 03 stills show no frame. Widening it (round 2 eased normal, or a wider lobe) turns it into a band, so it was left as a highlight.
  - Needs the owner (mark): the remaining notches cannot be removed without changing or regularising the approved mark outline. No mark code was changed in round 3.
  - Checked in Chromium with software WebGL at 390 and 1440 only. Nothing is claimed about real iPhones.
- Hero cloth folds recoloured from violet to navy (red channel no longer above green).
- Site pass: light grounds lead (03 ivory, 04 tan, 07 ivory, 08 tan); navy only for hero, box section and footer; 06 forest green. One Cormorant heading system. Dimensions now appear only in the hero bar and section 07, with inches. FAQ "dimensions" replaced by "What is in the set?".
- New brand patterns: windowpane (32 mm module) and herringbone (6 mm), files in `docs/packaging/patterns/`. On the site: windowpane rug in the new section 06 illustration, herringbone strip above the footer. The 06 illustration is new artwork drawn in code, pending owner sign-off.
- Premium packaging quote ceiling: `docs/packaging/premium-spec.md` (17 priced lines with fallbacks). Revision 5 sizes unchanged. The 3D box renders do not show the premium finishes.

## Mood targets allowed, owner 2026-12-07
- Owner: "Loosen the rule: use my concept renders as mood targets." The three renders are in `handoff/reference/mood/`. Scope is look only: light, colour, gloss, mood. Not geometry, not the separate copper plate, not the mark's shape. Details and the owner's verdicts live in `memory/taste.md`, which every loop reviewer reads.
