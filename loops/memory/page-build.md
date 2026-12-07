# Memory: page-build

What every run of this loop has learned. The planner reads it first, the reviewer checks "Works" every round, the scribe updates it after each round. Edit it yourself any time.

## Works (do not break)

- Grounds: 03 ivory, 04 tan, 05 navy, 06 forest green, 07 ivory, 08 tan, footer navy.
- Section 06 holds the top-down table illustration with the windowpane rug (`svg.table-scene`).
- Sections 06, 07 and 08 are two columns at 900 px and wider (`.split`), one column below.
- Waitlist form `#waitlist` has an empty `data-endpoint` and says nothing was sent. `node tools/qa/waitlist.cjs <outdir>` passes.
- Herringbone strip `.weave` sits above the footer.

## Tried and failed

## Watch for

- 3D stills render lazily. A flat brown or tan block in a capture is a still that had not rendered yet, not a design choice.
- `page.click` can hang under software WebGL. Use `page.evaluate`.
- `.claude/skills/` is gitignored. The Unslop detector may be missing in a fresh session.

## Run log
