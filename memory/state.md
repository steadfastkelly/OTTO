# State

Last updated: 2026-12-07

## Where things stand
- **Business:** no factory quote, no sample, no price, no ship date, no fulfilment plan. The website is ahead of the product.
- **Repo:** all work is on `claude/bold-gauss-82b895` in steadfastkelly/OTTO. Nothing is deployed. The public site at ottomahjong.github.io is the old version.
- **Artwork registry:** fixed. All 60 approved SVGs load lazily from `vignette-v4/artwork-registry.js`, built by `node tools/build-artwork-registry.mjs`.
- **Packaging 3D:** rebuilt to box revision 5 and rendering at 390, 360 and 1440 with no errors. Reads as a CAD study, not photography. Since 2026-12-07 the three box stills sit on a walnut tabletop drawn in code (render ground only, not part of the set); checked at 390 and 1440 only. The 80 shown tiles in the open box keep the flat print of the approved artwork: recessed caps were tried 2026-12-07 and put back, because at box size (about 22 px per tile) they showed no recess or gloss and made the Red and Green Dragon frames paler.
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
3. Closed 2026-12-07 with no site code change, round 3. Every tile view was captured and sampled (hero, The Set at p 1.4 and 1.8, the four stills, the open box): ivory, navy and amber already match the hero, so no light was changed. Recessed caps on the 80 shown box tiles were built twice and put back: thin strokes went dark in round 1, and in round 2 the Red Dragon frame stayed paler than the public version (copper pixel count 108 to 66 at 1440) with no recess or gloss visible. The box keeps the flat print and its capture is identical to 8566f6e. Showing recessed artwork in the box needs a closer box view, which is an owner decision. Values are in `memory/decisions.md`.
4. Part built 2026-12-07 (page-build loop, round 2), committed as 8d39586 and live, owner has not yet said keep or redo (Claude reads the walnut as too orange and uniform, closer to laminate than oiled walnut): walnut tabletop under the three box stills in 05, drawn in code on two 1024 px canvases, no photos. Tried on the family still in 04 and put back, because at 1440 the grain enlarges into soft even stripes; 04 keeps its flat `#594334` ground. Open: a walnut for 04 with real fine detail at that scale, and the box shadow is fainter on wood than on tan. Values are in `memory/decisions.md`.
5. Direct fixes: 768 px capture and tablet hero check; remaining items in `memory/audit-2026-12.md`.
Blocked on the owner: Pantones, signup tool for the waitlist, white paint question, blank-tile backs, real iPhone test.


Public link (owner switched on 2026-12-07): GitHub Pages serves this branch at https://steadfastkelly.github.io/OTTO/vignette-v4/ and updates on every push. The page carries `noindex` until the owner says it is ready. Every push is now public, so nothing that failed review goes on the branch.

Overnight run 2026-12-07 finished: queue items 1 to 4 are closed as described above. No loop is running. Next unattended work is item 5 only; everything else waits on the owner.

## Owner comments on the preview, 2026-12-07 (new queue, replaces the finished one)
Done: bronze plate and frosted amber on every tile; engraving still macro and its background bands; footer weave seam.
1. Hero stalls on first scroll on the owner's iPhone, then the second half arrives at once. Likely cause: `prepareSet()` and the stills build on the main thread at p > .35. Fix before more visuals.
2. Section 04: flat lay of the tiles on the same walnut table as the box (owner comment). Needs the walnut scale fixed first; it striped at 1440 last time.
3. Section 06: replace the drawn overhead table with a 3D render (owner comment).
4. Section 05 pouch: owner wants a bag with a top zip and a bronze bar pull engraved "Vignette". The fabric word in the comment is unclear ("baby tweet"); ask. Changes approved packaging, so the spec in `docs/packaging/` must change with it.
5. Headings: owner asks to consider a mid-century typeface for h1 to h3. Offer options; Cormorant stays until chosen.
