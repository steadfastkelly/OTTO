# State

Last updated: 2026-12-08

## Where things stand
- **Business:** no factory quote, no sample, no price, no ship date, no fulfilment plan. The website is ahead of the product.
- **Repo:** all work is on `claude/bold-gauss-82b895` in steadfastkelly/OTTO. GitHub Pages serves this branch, so every push is public (owner switched this on 2026-12-07, page carries `noindex`). Root `index.html` redirects to `vignette-v4/` since 2026-12-08.
- **Artwork registry:** fixed. All 60 approved SVGs load lazily from `vignette-v4/artwork-registry.js`, built by `node tools/build-artwork-registry.mjs`.
- **Packaging and stills:** every static still below the hero is a Cycles render shipped as webp (`vignette-v4/renders/`, pipeline in `tools/render-gathering/`). Section 05 is five photographic shots of box revision 5 (hero, unboxing, detail, knolling, pour); poses in `packaging.js` `poses()`, cameras in `product-details.js` `SET`. Known defects: bronze plate edge shows on the reverse. Tile pouch now stands (navy tweed, gusset base) and the dice pouch is a drawstring bag, 2026-12-08. Checked at 390 and 1440 only.
- **Project audit (2026-12-08):** owner-only artifact "Otto project audit and how to ask", https://claude.ai/artifact/6FEfjxFjmrGmtKasr6SkWx. Repo, Dropbox and process findings; the "needs you" rows await owner approval. The OpenAI mcpfs zip in the Dropbox skill folder is a filesystem server, not a review tool; not used.
- **Box diagram:** `docs/packaging/index.html`, published as artifact "Vignette Box Anatomy". No open questions.
- **Landing page:** audited. Only the waitlist is added; other findings open. See audit-2026-12.md. Since 2026-12-07 section 04 shows a flat lay on the walnut table. Owner layout, same day: landscape 5:3 at every width, four rows of ten (each suit 1 to 9 plus its Dragon; then four Winds, two Flowers, two Jokers, a blank, one tile turned to show the back). Checked at 390 and 1440 only.
- **Waitlist:** header link + form in section 07 (`#waitlist`, logic in `vignette-v4/waitlist.js`). NOT wired: `data-endpoint` on the form is empty, so it sends nothing and says so. Owner must pick a signup tool. Test: `node tools/qa/waitlist.cjs <outdir> 8002`.
- **Tile authority:** `handoff/OTTO_Tile_Rendering_Specification.md` (added 2026-12-07). Checked: `vignette-v4/index.html` geometry and material constants match it; `handoff/assets/tiles/` is byte-identical to OTTO_Tiles_R1.5.zip (sha256 51f28c7d…). Never paraphrase tile specs from memory; copy from section 2 to 5.
- **Quote pack:** `docs/rfq/README.md` + `tile-section.svg`, version 2 rewritten from the spec, not sent. Missing before sending: Pantone references, NDA, reply-by date.
- **Suppliers:** website check done, see market.md. Shortlist MALADA, Wetop, Sunday Knight. Nobody contacted.

## Next steps
1. Owner: choose Pantones, send NDA then RFQ to MALADA, Wetop and Sunday Knight.
2. Owner: choose the signup tool; then set `data-endpoint` and adjust the POST body in `waitlist.js` if the tool needs it.
3. Pause render polish until a physical sample exists.

## Known defects
- Clear back: edge and depth fixed 2026-12-07 (see decisions.md). Material loop rounds 1 to 3, 2026-12-07, not yet committed: the right-seam hairline at hero p 1 and the cream patch in the `reverse` still are gone, brush lines show faintly through the amber, the lifted plate reads lit. Still open: the mark keeps notched walls on the one-unit jogs of its traced outline, as before (needs a vector file or leave to refit, owner); in the `reverse` still the mark reads quieter than before (no cream floor, no lit lip) and the left and top bevel band is still up to 36 levels darker; a pale patch at the upper right of the back at 1440 hero p 1. Samples are in decisions.md.
- Packaging: box reads near-black not navy, soft goods look fake, tray contents too small to read, closed shot letterboxed on mobile.
- QA workflows deleted 2026-12-08 (owner approved): they never ran on this branch. Checks are local: `loops/checks/`.
- Unslop detector: glow shadow (old, not triaged) and tracked-caps label on the header waitlist link (kept on purpose, it matches "VIGNETTE / 01" beside it).

## Not verified
- Native iOS. Throttled mobile load (no Lighthouse run). First-frame cost of three.js (about 200 KB wire, 1.27 MB parsed).

## Design skills (installed 2026-12-07)
- `.claude/skills/` is tracked in git since 2026-12-07 (owner request), so the skills stay. It holds `unslop-anything` and the two taste packs: `design-taste` plus 23 companions (quiet-luxury, retro-print, taste-design-review, and so on) and `design-taste-frontend` (tasteskill 2.5.1, complete, including its 38 MB starter `assets/` kit, added 2026-12-07 at the owner's request).
- Use them as an audit and checklist on the existing page. `design-taste-frontend` is a build-from-scratch kit; its starter and "deal" steps conflict with the no-redesign rule, so do not run them here.
- Site-wide aesthetic pass: done and captured in two loops at 390 and 1440 (see decisions.md, 2026-12-07). Private preview refreshed.

## Priority queue for unattended work (set 2026-12-07, owner may reorder)
1. tile-render loop: the "reverse" still in section 03 reads dark red-brown; make it read amber over bronze like the hero reverse. DONE 2026-12-07, met in round 1.
2. Reopened 2026-12-07 as the material update loop (rounds 1 to 3 built, not committed): right-seam hairline gone at 390 and 1440, brushed bronze, lit plate in the exploded view, reverse still without glare. A reverse cap meshed from the mark's outline was built in round 1 and taken out in round 2 (grey pixels, softer mark, notches unchanged); the cap is the earlier height grid. Still open: notches on the one-unit jogs of the traced mark, which need the owner (vector file, or leave to refit within 0.034 mm). Values are in `memory/decisions.md`.
3. Closed 2026-12-07 with no site code change, round 3. Every tile view was captured and sampled (hero, The Set at p 1.4 and 1.8, the four stills, the open box): ivory, navy and amber already match the hero, so no light was changed. Recessed caps on the 80 shown box tiles were built twice and put back: thin strokes went dark in round 1, and in round 2 the Red Dragon frame stayed paler than the public version (copper pixel count 108 to 66 at 1440) with no recess or gloss visible. The box keeps the flat print and its capture is identical to 8566f6e. Showing recessed artwork in the box needs a closer box view, which is an owner decision. Values are in `memory/decisions.md`.
4. Part built 2026-12-07 (page-build loop, round 2), committed as 8d39586 and live, owner has not yet said keep or redo (Claude reads the walnut as too orange and uniform, closer to laminate than oiled walnut): walnut tabletop under the three box stills in 05, drawn in code on two 1024 px canvases, no photos. Tried on the family still in 04 and put back, because at 1440 the grain enlarges into soft even stripes; 04 keeps its flat `#594334` ground. Open: a walnut for 04 with real fine detail at that scale, and the box shadow is fainter on wood than on tan. Values are in `memory/decisions.md`.
5. Direct fixes: 768 px capture and tablet hero check; remaining items in `memory/audit-2026-12.md`.
Blocked on the owner: Pantones, signup tool for the waitlist, white paint question, blank-tile backs, real iPhone test.


Public link (owner switched on 2026-12-07): GitHub Pages serves this branch at https://steadfastkelly.github.io/OTTO/vignette-v4/ and updates on every push. The page carries `noindex` until the owner says it is ready. Every push is now public, so nothing that failed review goes on the branch.

Overnight run 2026-12-07 finished: queue items 1 to 4 are closed as described above. No loop is running. Next unattended work is item 5 only; everything else waits on the owner.

## Owner comments on the preview, 2026-12-07 (new queue, replaces the finished one)
Done: bronze plate and frosted amber on every tile; engraving still macro and its background bands; footer weave seam. Follow-up built 2026-12-07, not committed: brushed streaks on the bronze, lit plate in the exploded view, softer frost highlight, reverse still without the cream patch.
1. Hero stall on first scroll: fix shipped 2026-12-07 (Set builds on the first screen). Waiting for the owner to confirm on iPhone.
2. Section 04: done 2026-12-07 to the owner's four-rows-of-ten layout (40 tiles, landscape). Open: labels are small on a phone (tile about 31 px wide at 390); the turned tile's back reads terracotta, darker than the hero amber, and its plate uses a render-only copy of the bronze at metalness .55.
3. Section 06: rebuilt 2026-12-07 (page-build loop, game in play), not committed by the builder, owner has not seen it. The racks question is answered by the owner's own request with a reference image: the same round 1220 mm (48 in, an estimate) walnut table, straight down, now shows an American game in the middle of play with only our set's pieces: four walnut racks with pushers as table props, walls of two-high stacks backs up against the pushers with the wall being drawn from (North's, down to its last stacks) curtsied toward the middle, every seat keeping some wall, 14 tiles for East (the dealer) and 13 for the others counting exposures, exposures face up on three rack ledges (groups of three or more, Jokers in, no runs or pairs), 14 discards face up in the middle with the hero's recessed faces, the two dice off the end of East's rack and the bronze-finished stainless dealer tile beside it, mark side up. Rug has a woven pile and calmer navy squares; chairs have an upholstery texture. Phones get a closer frame toward East's seat (faces about 42 canvas px wide) with the table's round edge as an arc; desktop keeps the full-table frame. Wall backs use a render-only plate colour `#f2bf81` on this still only. Open: no cut mark on the wall backs; owner has not seen it. Details in `memory/decisions.md`.
4. Section 05 pouch: tweed bag with a top zip and a bronze bar pull engraved "Vignette". Changes approved packaging, so `docs/packaging/` and the RFQ change with it; check it still fits the 75 mm box height.
5. Headings: Poiret One is on the `h1` and all seven `h2` since 425ac23 (measured in Chromium at 390 and 1440: the font file loads and those eight elements compute to it). Open: the owner then wrote "actually use this font" with the Poiret One link. Nothing was changed for that, because it has two readings and nobody has asked yet. Ask the owner one question: is Poiret One missing on their screen (then check the preview serves 425ac23 and the font loads there), or should it cover more than headings? Still Jost: caption titles (7), FAQ questions (3), nav, kickers, section numbers, labels, buttons. Still Cormorant: intro lines, "The art of gathering.", "A language of play.", captions, body, the lid line. Do not widen it without the answer.
