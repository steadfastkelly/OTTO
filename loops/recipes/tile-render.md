# Loop: tile render

Improve how the 3D tile looks or performs until real browser captures match the master specification. Use it for material, lighting, shadow and performance work on the tile.

- **mode:** build
- **rounds:** 3

## Give it

- **goal:** the defect or the look, and where it shows. "The reverse still in section 03 reads dark red-brown; it should read as amber over bronze like the hero reverse."
- **target:** `vignette-v4/index.html` (hero materials and lights) or `vignette-v4/product-details.js` (the stills).

## Done when

1. `node loops/checks/site_check.js --hero 0,0.55,0.9,1 --shots engraving,profile,reverse,family` exits 0.
2. The reviewer opens the hero frames at 390 and 1440 and confirms each: ivory face with glossy recessed paint; ivory and navy opaque and clearly different; the back is transparent amber with bronze visible through it; the cut edge of the amber layer is not white, grey or black; the Otto mark is readable on the reverse.
3. The reviewer opens the four stills and confirms the same materials read the same way there. A still that is much darker or a different hue than the hero fails.
4. The goal's own defect is gone in the capture that showed it. The reviewer names the file.
5. Locked values are untouched: `git diff` shows no change to tile size (22.225 x 31.75 x 14), the three equal layers, radius and bevel 2, artwork height 24.119, the SVG artwork, or the colours `#f0e4cf`, `#171839`, `#ac7352`.
6. The hero choreography is untouched: scroll length, reveal timing, orbit handoff and release. `git diff` shows no change to those lines unless the goal names them.
7. On phones the tile stays clear of the logo at every captured frame.
8. `python3 loops/checks/text_rules.py --changed` passes.
9. Any changed CODE value is listed for `memory/decisions.md` with old and new numbers.
10. Look: the reviewer reads `memory/taste.md`, opens each changed capture beside the nearest image in `handoff/reference/mood/`, and says in one line whether the capture is closer to it than the previous capture in light, colour and gloss. Further away fails.
11. The memory's "Works" list still holds.

## Scope

Material, light, shadow, environment and texture code in `vignette-v4/index.html` and `vignette-v4/product-details.js`. `memory/decisions.md` for the changed values.

## Never

- Change geometry, artwork, layer count or the bronze from a thin coating to a plate.
- Judge by numbers alone. A contrast figure or a passing script is not a look. Open the capture.
- Take geometry, proportions, the mark's shape or a fourth layer from the mood renders. They are targets for light, colour, gloss and mood only (`memory/taste.md`). No other AI-generated picture is a target.
- Claim anything about real iPhones. This browser is Chromium with software WebGL.
- Open a pull request, merge, deploy or make anything public.
