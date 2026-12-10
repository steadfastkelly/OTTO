# Motion and render rules

How the landing page should move, and how renders are made for it. Goal (owner, 2026-12-10): "get as close to [Apple's] immersive experience as possible." Read this before building any scroll scene or render for the page.

## Scroll scenes

- One continuous story. Scenes sit on the site background. Never box a render in a card, panel or cropped container.
- The tile is the hero product. It gets the longest scene and the most light.
- Pin a scene for about 150 to 250vh of scroll. Longer pins read as stuck (v5 turn is 600vh: too long, cut to about 380).
- Animate only opacity and transform, with lerp smoothing (GSAP scrub 0.6 is fine).
- Copy fades or slides over about 10% of its scene, never across the whole scene.
- Pins use `100lvh` height so iOS does not show a strip under them. Bottom offsets: `calc(Xsvh + 100lvh - 100svh)`.
- Short clips that need no scrubbing (a lid opening, a pour) autoplay once when they enter view. They do not loop.

## Frame sequences (scroll-scrubbed objects)

- What Apple does (airpods-pro page, 2026-12-10): transparent VP9 webm with alpha, every frame a keyframe, 30 fps, about 16 KB per frame, inside a sticky pin. Non-scrubbed clips are H.264 at about 6.4 Mbps with normal keyframes.
- Our version: webp frames with alpha, quality 80, two sizes (1440 and 960), drawn to a canvas. About 30 frames per 100vh of scroll. Aim for under 40 KB per frame at 1440.
- Render the object with a transparent background (`film_transparent`, RGBA) so it floats on the page. No baked floor or backdrop.
- Preload the first frame before the scene, the rest lazily.

## Renders

- Shape gloss with large reflected soft lights, not small hot keys. A hot key blows out the face (owner, 2026-12-09: too blown out).
- Turntable key light: about 5 W, size 0.045, exposure -0.5, AgX Medium High Contrast. Sweep the key from above right to above left.
- Transmission bounces 8 to 12 for the acrylic.
- Bronze under the amber back renders satin, not brushed (`turn.py` with `TURN_FIX=ub`). This is render-only; the physical spec is unchanged.
- Cut-out stills (no table, transparent) use `tools/render-gathering/flat_cutout.py`.
- The bevel is locked geometry. Do not round it to fix a look.
