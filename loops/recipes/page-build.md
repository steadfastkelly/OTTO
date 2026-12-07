# Loop: page build

Build or revise a large piece of the Vignette page until it passes the project's gates. Use it for a whole section or a change that touches several sections. Not for a one-line fix.

- **mode:** build
- **rounds:** 3

## Give it

- **goal:** what the section should do, in a sentence. "Rebuild section 05 so the box images sit on a walnut ground."
- **target:** `vignette-v4/index.html`, plus any sibling `.js` file the goal names.

## Done when

The reviewer runs every one and quotes the result.

1. `node loops/checks/site_check.js` exits 0: no sideways scroll at 390 or 1440, no script errors, no failed 3D still.
2. The reviewer opens every screenshot of the changed sections, 390 first, and confirms: nothing overlaps, nothing is clipped, no empty block where a picture should be, text is readable.
3. The reviewer opens the hero screenshots and confirms the hero is unchanged unless the goal names it: tile below the logo on phones, three-layer reveal, amber reverse.
4. `python3 loops/checks/text_rules.py --changed` passes.
5. `node .claude/skills/unslop-anything/scripts/detect.js vignette-v4 --platform web --json` shows no hit beyond the two known ones (glow-shadow on line 5, tracked-caps-label). If the skill folder is missing, this check fails: say so.
6. One `h1`. Headings in order. One heading style: Cormorant display in every section.
7. Every fact on the page traces to `CLAUDE.md`, the tile specification or `docs/packaging/`. Every measurement has inches beside it, except the hero spec bar.
8. No tile dimension appears in more than the hero bar and section 07.
9. The memory's "Works" list still holds.

## Scope

`vignette-v4/index.html`, `vignette-v4/waitlist.js`, `vignette-v4/product-details.js`. Tile materials, geometry and the hero script belong to the tile-render loop.

## Never

- Change tile geometry, the approved SVG artwork, packaging sizes or the hero choreography.
- Add a price, date, review, supplier or any fact the sources do not hold. If the page needs one, stop and list it under `blocked`.
- Put an AI-generated image on the page, pass a stock photo off as the product, or use another maker's artwork. The mood renders in `handoff/reference/mood/` are for comparison only and never ship.
- Add a library, a build step or a third-party script.
- Open a pull request, merge, deploy or make anything public.
