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
- Hero cloth folds recoloured from violet to navy (red channel no longer above green).
- Site pass: light grounds lead (03 ivory, 04 tan, 07 ivory, 08 tan); navy only for hero, box section and footer; 06 forest green. One Cormorant heading system. Dimensions now appear only in the hero bar and section 07, with inches. FAQ "dimensions" replaced by "What is in the set?".
- New brand patterns: windowpane (32 mm module) and herringbone (6 mm), files in `docs/packaging/patterns/`. On the site: windowpane rug in the new section 06 illustration, herringbone strip above the footer. The 06 illustration is new artwork drawn in code, pending owner sign-off.
- Premium packaging quote ceiling: `docs/packaging/premium-spec.md` (17 priced lines with fallbacks). Revision 5 sizes unchanged. The 3D box renders do not show the premium finishes.

## Mood targets allowed, owner 2026-12-07
- Owner: "Loosen the rule: use my concept renders as mood targets." The three renders are in `handoff/reference/mood/`. Scope is look only: light, colour, gloss, mood. Not geometry, not the separate copper plate, not the mark's shape. Details and the owner's verdicts live in `memory/taste.md`, which every loop reviewer reads.
