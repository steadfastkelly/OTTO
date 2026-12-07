# Memory: page-build

What every run of this loop has learned. The planner reads it first, the reviewer checks "Works" every round, the scribe updates it after each round. Edit it yourself any time.

## Works (do not break)

- Grounds: 03 ivory, 04 tan, 05 navy, 06 forest green, 07 ivory, 08 tan, footer navy.
- Section 06 holds the top-down table illustration with the windowpane rug (`svg.table-scene`).
- Sections 06, 07 and 08 are two columns at 900 px and wider (`.split`), one column below.
- Waitlist form `#waitlist` has an empty `data-endpoint` and says nothing was sent. `node tools/qa/waitlist.cjs <outdir>` passes at 360, 390, 768 and 1440 (needs the repo served on 127.0.0.1:8002).
- Herringbone strip `.weave` sits above the footer.
- Section 05 walnut ground (`package-closed`, `package-covered`, `package-open`) in `vignette-v4/product-details.js`: passes at 390 and 1440. Board figure visible, box about (35,32,41) reads against wood about (129,90,63), contact shadow present, no table edge or horizon, no moire, box and tile pixels unchanged from baseline (over 99.5% within 2 levels).
- Walnut applies only when `packaging` is true: `surface=packaging?WALNUT.tone:wood?'#594334':'#cbb89c'`. Values: tone `#78523a`, roughness .68, bumpScale .1, plane 2000 to 6000, two 1024 canvases, 768 by 384 mm, max anisotropy.
- Walnut is procedural only: `drawWalnut` uses `document.createElement('canvas')` and `THREE.CanvasTexture` with fixed seed 977. No loader, no image file, no `handoff/reference/mood/` path, no `Math.random`.
- Section 04 family still is at HEAD values: ground `#594334`, plane 480, roughness .89. Ground corner pixels equal baseline at 390 and 1440 (89,55,35 / 87,53,35).
- `engraving`, `profile`, `reverse` stills are pixel-same as baseline at 390 and 1440 (flat `#cbb89c`, roughness .89, plane 480).
- Hero frames p0, p0.55, p0.9, p1 at 390 are `same` as baseline; 1440 p0 and p1 match by eye.
- Tile faces unchanged from baseline: ivory patch (224,212,194) at 1440, ivory mean (223.3,210.8,192.5) at 390, copper-red pixel count 685 at 1440 and 216 at 390.
- Site check passes at 390 and 1440: `pass` true, overflow 0, `failedStills` [], `errors` [].
- `vignette-v4/index.html` and `vignette-v4/packaging.js` have no diff against HEAD. `#presentation .product-shot` placeholder stays `#1a2137`, line 61 stays `#4a382b`. One `h1`, then seven `h2`.
- detect.js reports only two findings: glow-shadow at `index.html` line 5 and tracked-caps-label at line 99.
- No wood-ground highlight is blown: brightest wood pixel 179,137,101, none above 235, no glare band.
- `memory/decisions.md` 2026-12-07 walnut entry matches the diff, says 04 was tried and put back, has a "Not cleared" list and ends with the Chromium-only line. `memory/state.md` queue item 4 says "part built".

## Tried and failed

- Round 1, 2026-12-07: one shared 1024 px walnut map (0.375 mm per pixel, repeat 768 by 384 mm) used for the family still with plane span 480. At 1440 the camera magnifies it until the grain turns into soft, evenly spaced horizontal bands (one 20 px repeat is 94% of the detail in the bottom margin, 16 px and 71% in the top). Reads as blurred corduroy under crisp tiles. Cause: fibre term `noise(u*28,y/2,...)` has a 2-pixel period that enlarges into ruled lines. Fine at 390, fails at 1440.
- Round 1: builder kept walnut on section 04 after it failed and wrote "nothing was put back" in `memory/decisions.md`. The goal's put-back rule was not honoured and the record was wrong.
- Round 1: `#presentation .product-shot` set to walnut `#78523a`. At 390 the closed-box canvas is letterboxed in a 4:3 frame, so flat brown strips showed above and below the wood. Put back to `#1a2137`.
- Round 1: anisotropy capped at 8 to cut render time. No time gain, image differed by 1 level at most. Reverted to `getMaxAnisotropy()`.
- Round 2: no second walnut attempt was made for the family still. Section 04 was put back to HEAD and the `table` flag removed. Walnut under the family still is still open: the goal was met by the put-back rule, not by a working 04 table.

## Watch for

- 3D stills render lazily. A flat brown or tan block in a capture is a still that had not rendered yet, not a design choice. Exception: the family still has a flat brown `#594334` ground by design.
- `page.click` can hang under software WebGL. Use `page.evaluate`.
- Put-back is per still and per width: one "no" at either 390 or 1440 means that still goes back to HEAD values. For section 04 that is `product-details.js` family ground `#594334` and `index.html` line 61 `#4a382b`. Then rewrite the `memory/decisions.md` walnut entry and `memory/state.md` (queue item 4, Packaging 3D line) to say what was put back.
- Judge the family still at 1440 by zooming on the margins (bottom rows 850 to 950, top margin, lower left beside BAM). The 390 capture hides grain magnification.
- The family still is a much closer view than the box stills. A walnut map that works for 05 is not automatically fine for 04; it needs its own scale or more texel density and no 2-pixel-period fibre term.
- Residual in 05, not a failure yet: near foreground of the 1440 closed still, the fibre reads as fine even hatching about 3 px apart when zoomed. Same fibre term as the 04 failure; check it if the camera or map scale changes.
- Against the mood renders the walnut stills are matte with broad even light; the mood is glossier and softer-lit. Warmer than the beige baseline, but gloss and softness are not matched.
- Navy letterbox strips above and below the closed-box still at 390, and a 1 px navy row at the top and bottom of some stills, are in the baseline. Not regressions.
- The waitlist check fails with ERR_CONNECTION_REFUSED unless the repo is served on port 8002 first. Its one console 500 is the test's own fake-bad route.
- Still timings vary by machine and run. Compare against an untouched HEAD copy timed in the same session, not against quoted numbers. Round 2: package-open 11.3 and 11.5 s against HEAD 10.0 and 10.9 s (allowance is 2 s); family about 24.7 s.
- With 05 on walnut and 04 at HEAD, the "all put back" check [18] exits 1. That is expected, not a failure.
- `loops/memory/page-build.md` shows as modified in `git status` during a run. It is the scribe's file, not page work.
- The working tree can already hold an uncommitted earlier attempt. Check `git status` and `git diff` against HEAD (bd212a5 through round 2, nothing committed or pushed) before building.
- The walnut ground supersedes the ground values in specification section 9; the spec file itself is not edited, the change is recorded in `memory/decisions.md`.

## Run log

- 2026-12-07, goal: procedural walnut tabletop under the 04 family still and the three 05 box stills. Round 1: not met. Checks 13 and 18 failed: family grain is blurred corduroy at 1440, and section 04 was not put back while the record said nothing was put back. Section 05 walnut passed. No regressions.
- 2026-12-07, same goal. Round 2: met. All 19 checks pass, no failures, no regressions. 05 keeps the walnut; 04 put back to HEAD and reported as open. Uncommitted.
