# State

Last updated: 2026-12-07

## Where things stand
- **Business:** no factory quote, no sample, no price, no ship date, no fulfilment plan. The website is ahead of the product.
- **Repo:** all work is on `claude/bold-gauss-82b895` in steadfastkelly/OTTO. Nothing is deployed. The public site at ottomahjong.github.io is the old version.
- **Artwork registry:** fixed. All 60 approved SVGs load lazily from `vignette-v4/artwork-registry.js`, built by `node tools/build-artwork-registry.mjs`.
- **Packaging 3D:** rebuilt to box revision 5 and rendering at 390, 360 and 1440 with no errors. Reads as a CAD study, not photography.
- **Box diagram:** `docs/packaging/index.html`, published as artifact "Vignette Box Anatomy". No open questions.
- **Landing page:** audited. Only the waitlist is added; other findings open. See audit-2026-12.md.
- **Waitlist:** header link + form in section 07 (`#waitlist`, logic in `vignette-v4/waitlist.js`). NOT wired: `data-endpoint` on the form is empty, so it sends nothing and says so. Owner must pick a signup tool. Test: `node tools/qa/waitlist.cjs <outdir> 8002`.
- **Tile authority:** `handoff/OTTO_Tile_Rendering_Specification.md` (added 2026-12-07). Checked: `vignette-v4/index.html` geometry and material constants match it; `handoff/assets/tiles/` is byte-identical to OTTO_Tiles_R1.5.zip (sha256 51f28c7d…). Never paraphrase tile specs from memory; copy from section 2 to 5.
- **Quote pack:** `docs/rfq/README.md` + `tile-section.svg`, version 2 rewritten from the spec, not sent. Missing before sending: Pantone references, NDA, reply-by date.
- **Suppliers:** website check done, see market.md. Shortlist MALADA, Wetop, Sunday Knight. Nobody contacted.

## Next steps
1. Owner: choose Pantones, send NDA then RFQ to MALADA, Wetop and Sunday Knight.
2. Owner: choose the signup tool; then set `data-endpoint` and adjust the POST body in `waitlist.js` if the tool needs it.
3. Pause render polish until a physical sample exists.

## Known defects
- Clear back: edge and depth fixed 2026-12-07 (see decisions.md). Clipping fixed with satin bronze. Still open: a faint rectangular frame from the recessed-cap ring shows on the back; the macro `reverse` still is dark brown.
- Packaging: box reads near-black not navy, soft goods look fake, tray contents too small to read, closed shot letterboxed on mobile.
- QA workflow assertions updated for the new box but not run in CI.
- Unslop detector: glow shadow (old, not triaged) and tracked-caps label on the header waitlist link (kept on purpose, it matches "VIGNETTE / 01" beside it).

## Not verified
- Native iOS. Throttled mobile load (no Lighthouse run). First-frame cost of three.js (about 200 KB wire, 1.27 MB parsed).

## Design skills (installed 2026-12-07)
- `.claude/skills/` is tracked in git since 2026-12-07 (owner request), so the skills stay. It holds `unslop-anything` and the two taste packs: `design-taste` plus 23 companions (quiet-luxury, retro-print, taste-design-review, and so on) and `design-taste-frontend` (tasteskill 2.5.1, complete, including its 38 MB starter `assets/` kit, added 2026-12-07 at the owner's request).
- Use them as an audit and checklist on the existing page. `design-taste-frontend` is a build-from-scratch kit; its starter and "deal" steps conflict with the no-redesign rule, so do not run them here.
- Site-wide aesthetic pass: done and captured in two loops at 390 and 1440 (see decisions.md, 2026-12-07). Private preview refreshed.

## Priority queue for unattended work (set 2026-12-07, owner may reorder)
1. tile-render loop: the "reverse" still in section 03 reads dark red-brown; make it read amber over bronze like the hero reverse. DONE 2026-12-07, met in round 1.
2. Stopped at round limit 2026-12-07, partial gain kept, not retried. Frame on the tile back is gone on three sides and in both stills. Still open: a light hairline on the right seam in the hero at p=1 (390 and 1440), and notched mark walls with light lip dots, clearest in the 1440 reverse still. What was tried is in `loops/memory/tile-render.md`.
3. tile-render loop, owner request 2026-12-07 ("apply all realism updates to everywhere the tiles show up"): capture every place tiles appear (hero, The Set at p 1.4 and 1.8, the four stills, the open box) and bring any that look darker, flatter or a different hue into line with the hero. All of them already share the hero's materials and geometry (Set via `face()`, stills via `hero`, box via `shellMats`), so the gaps are lighting per shot and the box tiles' flat printed faces. Owner, same day: "Recess the artwork on the box tiles too." Plan: pass `face` into `makePackaging`, and give the 80 shown tiles (32 designs in `packManifest.leftTop` and `rightTop`) real recessed caps with the hero's paint material at low detail (texture about 256 wide, mesh step about .2, roughly 25k triangles per design, 2M for the pack). The box image is rendered once to a still, so frame rate is not at risk; build time and memory on phones are. Keep the flat print as the fallback if a cap fails to build.
4. page-build loop: walnut tabletop ground under the tiles in 04 and under the box in 05, drawn as a 3D material, no photos.
5. Direct fixes: 768 px capture and tablet hero check; remaining items in `memory/audit-2026-12.md`.
Blocked on the owner: Pantones, signup tool for the waitlist, white paint question, blank-tile backs, real iPhone test.


Public link (owner switched on 2026-12-07): GitHub Pages serves this branch at https://steadfastkelly.github.io/OTTO/vignette-v4/ and updates on every push. The page carries `noindex` until the owner says it is ready. Every push is now public, so nothing that failed review goes on the branch.
