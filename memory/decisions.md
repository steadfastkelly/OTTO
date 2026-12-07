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
