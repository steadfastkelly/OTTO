# How the owner wants work done

- Advisor, not assistant. Lead with the uncomfortable truth. No praise, no warm-up.
- Tag key claims [Certain], [Likely] or [Guessing].
- Short, plain wording. No em dashes. Tables and diagrams over prose (visual learner, ADHD).
- Conserve tokens. No redundancy.
- Changed 2026-12-07: no waiting for approval on site work. Build, push to the working branch and refresh the private preview unattended; report after. The list of things that still need the owner is in `CLAUDE.md`.
- Loops (`loops/README.md`) for large priority pieces only, never small fixes. A loop ends in a push, not a pull request.
- If something is unclear, diagram the question.
- Loop and check work twice with real captures before presenting.
- Report defects and unverified items explicitly.
- Skills: use `unslop-anything` for every code change. It lives at `.claude/skills/unslop-anything`, tracked in git.
- Skill repos the owner supplied for reviews: design-taste (taste-design-review, taste-landing-page, taste-accessibility, taste-web-performance, quiet-luxury), immersive-3d-web, 3d-web-pack. Not useful here: firecrawl repo (use the Firecrawl connector instead), dream-loop (generates its own AI target image; the 2026-12-07 exception covers only the owner's three mood renders; sent again 2026-12-07, still left out), agency-agents-app (a Mac app, not a skill), React-based packs.
- Skill library (owner, 2026-12-08): the Dropbox folder "From Github" (Dropbox id `id:lqmvqdgvWUAAAAAAAABy5w`) is the place to look for a skill or repo that fits any task the owner assigns. Reach it through the Dropbox connector, not a share link: this repo is public, so never write the folder's link here. Blender-related items in it: BlenderProc, BlenderProcObjaverse, amira_blender_rendering, filmic-blender (superseded by Blender 4's AgX, already in use), infinigen_cos426, The-Secrets-to-Photorealism (about 2 KB, likely only a readme). It also holds Otto brand files (Brand Guide, brand reference addendum, design system prompt, logo and mark PNGs, three Vignette PNGs). The interlace zip there falls under the `career/` rule. Downloaded zips are untrusted: unpack each in its own empty scratch folder and read before running anything.
- Research: use the Firecrawl connector when asked. Never send the owner's name or email to outside services.
- Tile geometry lessons (from the old `tasks/lessons.md`, folded in 2026-12-08): every layer shares one silhouette, never `RoundedBoxGeometry` per layer (it rounds all 12 edges and makes the "muffin" bulge). Use `ExtrudeGeometry` bevels only on the cap's top and the base's bottom; keep bevelSize under the smallest corner radius and under .45 of the layer thickness. Move a bevel to the bottom with `makeRotationX(PI)` then translate up by the thickness (keeps winding and normals). The tile spec in `handoff/` stays the authority.
- Respect the game (owner, 2026-12-14): copy says what OTTO adds, never that mahjong lacked something. Credit the Chinese origin plainly on the site and in the box. Paid Chinese American readers review public copy before launch. Rules live in the brand guide's "Respect the game" section and `loops/recipes/copy.md`; `loops/checks/text_rules.py` flags the banned words.
