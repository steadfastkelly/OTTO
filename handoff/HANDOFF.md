# Otto Mahjong / Vignette — engineering and art-direction handoff

**Snapshot:** December 6, 2026. **Status:** active development, not production-ready. This is the continuation brief for a local coding agent. Read all sections before editing. The latest implemented candidate is deliberately separate from the established browser preview. Do not confuse successful syntax checks with visual approval.

## 1. Start here: repository and exact revisions

Repository: https://github.com/ottomahjong/website. Brand domain: https://ottomahjong.com. Existing separate game: https://ottomahjong.github.io/online-table/ (do not alter it).

| Role | Branch | Verified HEAD at handoff |
|---|---|---|
| Continue work here | `otto/packaging-editorial-candidate` | `09dd5e63ed7a3c230b8e06c4a1890193cfa1a25c` |
| Established V4 baseline | `claude/otto-tile-studio-aEiRd` | `bec0775c8d545648c645f5ca2af233700f9bf29c` |
| Protected main | `main` | `5d16c9abdf4ded7f5f33b7adcf86f3031a5036a9` |
| Archived prior site | `archive/legacy-website-2026-12-05` | `0d534398e656532b2fb136258a82c72f534b8645` |

- Current public preview URL used throughout the project: https://ottomahjong.github.io/website/vignette-v4/ . The exact current GitHub Pages deployment SHA could not be queried in this handoff; compare against the local baseline and confirm deployment source before publishing. Do not assume main contains V4; its inspected tree does not contain `vignette-v4/`.
- Candidate branch: https://github.com/ottomahjong/website/tree/otto/packaging-editorial-candidate
- Candidate pinned tree: https://github.com/ottomahjong/website/tree/09dd5e63ed7a3c230b8e06c4a1890193cfa1a25c
- Baseline pinned tree: https://github.com/ottomahjong/website/tree/bec0775c8d545648c645f5ca2af233700f9bf29c
- Latest candidate browser run: https://github.com/ottomahjong/website/actions/runs/47690914773 — **failed on both mobile profiles**. Tested SHA `6dc2dccd6a2750f160671777d08a3a7f7051524b`; the later HEAD changes the standing chart, not rendering code (verified latest commit file list). Re-run at HEAD before declaring anything complete.
- Earlier successful baseline run: https://github.com/ottomahjong/website/actions/runs/47659616007 (functional mobile QA, not final photoreal acceptance).
- Do not merge, force push, delete branches, deploy or alter production without owner approval. Work on a local continuation branch; `setup.sh` creates a separate detached baseline worktree for comparison.

### Source file map (relative to repo root)

| File | Purpose |
|---|---|
| `vignette-v4/index.html` | Active single-page app, CSS, Three.js scene, geometry, materials, shader, interaction, GSAP scroll, native sticky stage, section markup |
| `vignette-v4/product-details.js` | Lazy still-image capture for editorial macro views and packaging, reusing the live WebGL renderer |
| `vignette-v4/packaging.js` | Provisional millimetre fit, box/foam/lid, instanced tile packs, accessory tray, branding and metal token |
| `vignette-v4/set-assets.js` | Supplemental packed SVG subset loaded during collection preparation |
| `vignette-v4/assets.js` (moved from `vignette/` 2026-12-08) | Packed initial assets (original logo/mark and tile art subset) |
| `.github/workflows/packaging-candidate-qa.yml` | Candidate Playwright, Unslop and screenshot pipeline |
| `.github/workflows/vignette-set-qa.yml` | Established hero/orbit regression pipeline |
| `.github/workflows/vignette-material-qa.yml`, `vignette-visual-qa.yml` | Historical QA workflows; review rather than blindly rerun |
| `.unslop-anything/chart.md` | Standing project rules and mandatory two-loop gate |
| `memory/working-rules.md` (was `tasks/lessons.md`) | Earlier geometry lessons; current actual V4 geometry wins if old implementation notes differ |
| `index.html` | Earlier work (Tile Studio prototype), not the implementation target. `vignette/`, `vignette-v2/` and `vignette-v3/` were deleted 2026-12-08 with owner approval. |

## 2. First recovery task (do this before adding features)

**Confirmed defect from browser artifacts**: `Product detail: Error: Missing approved artwork 2Bam` in `packaging.js:69`, called by `makePackaging` and `product-details.js`. The runtime art map is only a subset; the full approved 60-SVG archive contains `2Bam.svg`. Both tests then time out waiting for `canvas[data-shot="package-covered"]`: the capture error handler replaces the canvas with a paragraph. The closed-box shot renders, but covered/open packaging views do not. This is not a GPU failure. Both tests reported `renderer: webgl`, `passed: false`. Do not mask the missing artwork with generic artwork or mock symbols.

1. Reproduce the failure at the pinned commit. Read `qa/phone-results.json`, `qa/compact-results.json` and full screenshots in the ZIP artifacts (in local checkout these are under `.handoff/qa/`).
2. Build an auditable full artwork registry directly from `assets/tiles/` or `assets/OTTO_Tiles_R1.5.zip` (in checkout `.handoff/assets/`). Preserve exact source files and names; verify 60 SVGs and every pack manifest key before starting any rendering. Prefer a deterministic asset generation/import step. Keep the current hero asset load small, use lazy loading for packaging. Do not confuse the asset registry with the actual physical tile count.
3. Preserve errors in DOM/status for reliable test diagnosis instead of silently removing canvases. Fix asset mapping, verify dimensions and material slots, check instancing supports custom shaders, UVs, transmission, shadow transforms and coatings. The existing code uses lower-detail shell/material maps for packaging scale, not full cap geometry; do not claim macro-level engraving there.
4. Re-run the existing candidate QA. Inspect actual images, correct defects, rerun, and inspect again. Only then request art direction. Unslop latest output: one minor colored-glow finding in `vignette-v4/index.html`; triage deliberately, not an automatic release pass.

**Other visual deficits:** reverse macro too dark or flat at some angles; closed box low contrast (measured contrast 24 in both latest profiles); clear acrylic can read as opaque or metallic; bronze reflection may overwhelm the blind mark; hard/detached-looking shadows in earlier stills. Verify stack support, no floating props, no layer interpenetration, and realistic light response. Candidate accessory tray and open package have not passed browser rendering at all. Some props are placeholders. Do not present them as approved.

## 3. Brand and creative authority

Brand name in prose: **Otto Mahjong**, product: **Vignette**. Design-forward American Mahjong. Objects designed together as a system for everyone at the table. Brand direction is mid-century American architectural/editorial design: Eames walnut, Bauhaus, warm lamplight, textured navy textile, restrained bronze, ivory, forest green, authentic social ritual. Aesop-like product care rather than resort/preppy/Palm Beach aesthetics. Avoid startup UI, clutter, generic cards, gratuitous decoration and pastel/novelty direction.

Authoritative hierarchy: (1) latest owner-confirmed specs here, (2) actual established V4 browser visual and original assets, (3) original brand guide and design-system prompt, (4) conceptual references for composition/material only. Older brand docs describe 166 tiles; **160 is the latest confirmed count**. Generated packaging concepts are not dimensional or artwork authority. They sometimes contain wrong logos or Chinese/competitor art. Never use those in production. The owner explicitly wants actual interactive code, not image generation passed off as a render.

Palette: night/navy `#1A2137`, deeper `#111829`, dark scene `#151925` / `#101522`, warm ivory page `#F5EDDF`, copper `#AF6B4F`, copper on dark `#D5A896`, copper on light `#694131`, forest `#163224`, walnut/stone brown. Original guide's `#E8EEF2` is a cooler bone color superseded by the warm ivory page direction. Physical colors are separate material parameters (see section 5). Typography: Jost (Futura-like) for interface/labels, Cormorant Garamond for editorial serif and italic emphasis; current V4 hero uses the serif display treatment established in browser. Keep current visual hierarchy rather than globally reverting to the older guide's heading recommendation. Use accessible solid text colors, modest tracked chapter labels, minimum readable size. Avoid unexplained UI changes.

Logo assets: `Otto Mahjong Logo@4x.png` and `Otto Mahjong Mark.png` (bundled). Use the exact original lockup and mark, never regenerate or redraw with invented typography. Copper lockup in dark header, clear space around logo; mark blind recessed on tile back and navy box. Preserve alpha/mask correctly; use original mark for branding. Concept references and historical renders are labelled in the bundle; they do not supersede specifications.

Voice: direct, specific, unhurried, human. Avoid marketing filler such as 'reimagined', 'elevated', 'curated', 'game-changer', 'premium' as an unsupported claim. Short elegant editorial copy. Existing lines: 'Vignette. / The art of gathering.', 'Three layers. / One continuous form.', 'Together. / Designed as one.', 'The Set. / A language of play.' Footer: 'One Table. Three Others.' Purchase strategy Amazon-first; no on-site checkout. Do not invent price, stock, launch date, Amazon listing or accessory commitments.

## 4. Authoritative tile engineering specification

| Property | Confirmed |
|---|---|
| Width | 22.225 mm (0.875 in) |
| Height | 31.75 mm (1.25 in) |
| Total thickness | 14 mm (0.55118 in) |
| Plan corner radius | 2 mm |
| Exterior face bevel | 2 mm |
| Three equal layers | 14/3 = 4.666666… mm each; UI rounds to 4.667 |
| Nominal flat face | 18.225 × 27.75 mm |
| Safe engraving envelope | 17.225 × 26.75 mm; minimum 2.5 mm from outer edge |
| Artwork visible height | 24.119 mm for all nonblank designs; do not normalize to full canvas size |
| Artwork width | Varies by original aspect ratio, centered; never stretch |
| Top/bottom artwork padding | 3.8155 mm each (outer dimensions) |
| Dragon frame corners | RedDragon, GreenDragon, SoapDragon outer border R1.5 mm at physical artwork scale; preserve stroke, placement, typography and colors |

Master archive is **OTTO_Tiles_R1.5.zip**, 60 original designs, only three revised dragon frames; all other designs untouched. Original source was `Otto_Tiles_Renamed(2).zip`. Bundle includes original master, extracted SVGs, corner proof and layout proofs. Exact names (case-sensitive) are in `assets/tiles/`. A blank tile is truly blank, not the Soap tile. For the animated Set show Soap instead of blank. Approved Joker: nine-diamond graphic, center bronze, navy lettering; not a jester illustration. Do not replace artwork with concept or competitor imagery.

Material stack front to back:
- Ivory acrylic with engraved artwork and glossy colored paint infill below surface. Never raised lettering; light and shadows must change within the cuts during rotation. Preserve exact SVG shape/color.
- Midnight navy solid acrylic core. Flush seam, no separate rounded pillow shape.
- Warm clear acrylic back cap above a thin reflective bronze-colored underlay/coating. The metal is NOT a thick fourth layer. Otto original mark is blind debossed into clear acrylic, no pigment by default. Earlier owner allowed bronze infill as fallback only if necessary; current implementation retains unpigmented deboss. Do not change physical finish without approval.

All layers share one continuous XY silhouette. Only the external face edges are bevelled; no rounded internal seams, no layer bulging. In assembled state no gaps, no clipping and no doubled side planes. In exploded view separate three equal layers along the local depth axis, then reassemble precisely.

### Render-only (not manufacturing approval)
Front recess 0.43 mm, front fillet 0.095 mm; reverse recess 0.55 mm, reverse fillet 0.125 mm. Both actual recessed caps use rounded profile generated from distance-to-edge field. Reverse profile texture 1280 px; hero cap mesh step ~0.045 mm, lower-detail set cap ~0.085 mm. Cavity shader samples 18 steps along light direction and attenuates local radiance/occlusion. This is a real-time approximation, not full path tracing. Preserve current visible effect unless correcting a verified defect; physical depth and tolerances require supplier validation. Rounded cavity walls, polished shoulders and contrasting floor are essential; do not just add a dark outline or bump to fake recess.

## 5. Existing rendering architecture and lighting

Vanilla HTML/CSS/JS (not React in the deployed version); Three.js **0.160.1**, GSAP **3.12.5** + ScrollTrigger; CDN import map/script tags. Playwright **1.57.0**, Node **22** in CI. No database, server framework, build pipeline or required site credentials. Earlier raw WebGL/software fallback, Threepipe/R3F exploration and concept prototypes are historical, not a reason to migrate now. Prefer incremental repair in current stack. For advanced stills, a physically based path-traced pipeline may be worth evaluating only after baseline repair and owner alignment.

V4 scene: `WebGLRenderer` antialias, alpha, high-performance; DPR cap 1.75; ACES filmic tone mapping exposure .86; sRGB output. Procedural navy textile folded background and procedural HDR-like softbox panels via PMREM, not a scanned cloth or actual HDR photograph. Camera FOV 48 mobile / 37 desktop, initial z=75. Existing shadow maps PCFSoftShadowMap, 1024², light direction/spot uniforms feed cavity shader. `lightHero()` blends front/reverse/collection lights; preserve phase behavior. Front key now upper right (owner moved it from upper left for more dramatic shadows), base key intensity 1.35 plus 1.42 front, warm rim .85 plus 1.80 front, corner spotlight intensity 2200 front, cooler low fill. The Set uses a distinct warm-white upper-right shadow-casting directional wash at (48,34,43), intensity 2.25 full phase, diagonal UV feather from upper right toward lower left, while preserving previous key shadows. Goal: illuminate top two-thirds of faces, light cascades across them, shadow direction consistent as tiles move. Do not wash out the dark navy paint or flatten the grooves.

Material starting values: ivory `#f0e4cf` roughness .24, clearcoat .28, IOR 1.49; navy `#171839` roughness .21, clearcoat .32, IOR 1.49; glass white transmission 1, roughness .065, IOR 1.49, thickness L, attenuation `#f7c99c` distance 35; bronze `#ac7352`, metalness 1, roughness .22. Reverse has local roughness map and rounded cut. Current values are renderer tuning, not product color tolerances. Validate transmission at grazing angles, reflection intensity, physically plausible contact shadows, and correct normals. Instanced packaging shaders need independent verification: custom per-model transforms may not account for instance matrices. The candidate still capture shares renderer and uniforms, takes multiple light samples and composites to a 2D canvas; ensure state is restored (DPR, size, uniforms, lighting), and avoid rendering the offscreen hero unnecessarily. Render stills with greater quality budget than live animation. Never use AI imagery as evidence of actual WebGL work.

## 6. Interaction and mobile-first motion

Visual reference: https://www.fragment.im/ (orbit motion, not site branding). GSAP reference https://gsap.com/docs/v3/Plugins/ScrollTrigger/. Design: dark immersive scene with centered interactive Joker; drag/orbit, flip/reset and tile controls; user scroll drives one continuous sequence. Chapter 01 assembled form, chapter 02 material separation with minimal leader lines tied to projected 3D coordinates, chapter 03 reverse and reassembly, then seamless handoff into The Set. Header and copy protected from tiles; specifically remove distracting decorative tiles in mobile hero and keep set arc below logo. No visible viewer borders. Mobile copy stays legible, no accidental scroll trapping; controls compact and respect native vertical scrolling.

The Set: intact tiles follow one common orbital ring rather than independent spinning. Front-facing, slight tangent rotation as each moves around ring, ordered overlap in projection only; no physical intersections. Foremost tile receives key light; tile behind receives actual shadow. Hero Joker becomes first tile in orbit, continuous velocity, no pause; other tiles arrive before it completes handoff. Repeat tiles to simulate an infinite train; when Soap reaches frame, sticky section releases into normal page scroll while tiles are still present (not an empty pause). Preserve forward/backward scroll reversibility, reduced-motion behavior and touch controls. Family sequence Joker, flower, wind, crak, bam, dot, dragon, soap; choose from approved variants. Current `placeSet()` uses shared ring center and D/E plane basis, mobile radius ww*2.20 vs desktop ww*1.40, mobile interval .145, compact shallower slope .18 vs .26; join and arrival easing occur over q≈0–.14. Existing data attributes record actual projected bounds, clearance, overlap, orbit, logoBottom, rendered progress. Do not trade off logo clearance for visual density. The owner prioritizes mobile first, desktop second.

## 7. Packaging — confirmed direction vs provisional geometry

Confirmed by owner: navy rigid book-style presentation box, concealed magnetic closure, soft-touch matte wrap, centered original blind branding (no foil/exterior print), charcoal fitted foam (fabric-laminated or flocked finish direction), layered reveal, accessory tray above tile foam. Reference: https://mahjongatelier.com/products/nordika and owner's unboxing stills. Borrow construction and editorial scale only. Do not use Mahjong Atelier brand/artwork. Interior message proposed/accepted direction 'The art of gathering.'; physical finish/supplier selection remains to be sampled. Navy pouch/tonal accessories. Box proportions must derive from actual tile size, not concept render.

**160 tiles total, four shrink-wrapped flat packs of 40 each:** Craks, Bams, Dots, remaining mixed/blanks. Exact per-design inventory not confirmed. Current code uses a provisional list of 36 suit tiles + four blanks per suit, plus mixed list containing winds/dragons/flowers/jokers/blanks; this is a visual placeholder allocation, NOT a playable-set manifest or manufacturing order. Confirm counts with owner before production. In current fit, two bays with two 40-tile packs stacked in each bay; each flat lay 5 × 8 tiles rotated 90 degrees to fit. Do not depict four enormous single-row bundles or invent tile heights.

| Current fit parameter | mm / value |
|---|---:|
| Exterior width × height × total depth | 370.55 × 247.85 × 69 |
| Rigid wall/base | 3 |
| Inside plan | 364.55 × 241.85 |
| Well W × H | 161.75 × 181.85 |
| Tile gap within pack | 0.35 (provisional) |
| Well clearance per edge | 0.8 (provisional) |
| Left/right foam margin | 12.525 (computed) |
| Front/rear foam margin | 30 (computed) |
| Central divider | 16 |
| Opposing semicircular finger notch | Ø25, R12.5 |
| Remaining foam behind each notch | 17.5 (computed) |
| Each pack thickness allowance | 14.8 (14 tile + film allowance) |
| Two packs thickness | 29.6 |
| Liner | 0.35 |
| Base-to-foam top | 34 (includes bottom board) |
| Removable tray outside plan | 362.55 × 239.85 |
| Removable tray depth | 30 |
| Lid clearance / lid thickness | 2 / 3 |
| Total capacity | 2 bays × 2 packs × 40 = 160 |

Depth stack bottom-to-top: 3 base + 0.35 liner + 29.6 packed tiles + 1.05 clearance to 34 foam top; 30 tray above foam; 2 lid clearance; 3 lid = 69. The tray must rest on structural perimeter/foam support, not tile faces; ensure stiffness and clearance and a real lift aid. Full-depth notches on opposing ends allow access to lower packs and room for fingers, not decorative shallow holes. Actual shrink film thickness, bundle extraction and foam compression need physical prototype. This is fit study only. Current shrink-wrap is a thin transparent top plane, not fully wrapped or realistic. Improve film seams, corners and specular highlights without obscuring artwork. Verify packaging notch winding and extrusion geometry in browser. Keep all manufactured surfaces and their contact positions plausible. Hinge/magnet hardware is implied in prototype, not fully engineered.

### Accessory tray
- Four 5 × 7 inch (177.8 × 127 mm) tile guide cards. Sleeve max 190 × 138 mm, current approximate thickness 4.5 mm. Original artwork only; actual guide layout and card text not finalized.
- Two flat shuffler paddles beneath sleeve: proposed 197 × 133 × 2.5 mm each. Sleeve + paddles approx 9.5 mm total; well depth 12 mm, ensure lift tab and finger clearance. They must be usable; material/style provisional. Compact 320 × 22 × 3 mm sticks optional, stacked in bottom well. Not full-length rack pushers; cannot claim full functionality.
- Navy loaded dice pouch max 112 × 94 × 23 mm. Current pouch placeholder is folded/gathered ellipsoid + cord; improve with physically plausible fabric, stitching/drawstring and contents support. Dice color/count/size not finally locked; avoid duplicates as unconfirmed extras.
- Proposed three flat Charleston stage coins Ø30 × 3 mm. Separate dealer coin optional, not committed; the collectible tile can serve as dealer marker. Confirm coin purpose/markings before production.
- **One bronze metallic collectible tile**, 22.225 × 31.75 × 3 mm provisional, matching underlying bronze/brass-like texture, satin-brushed surface and polished edges, recessed coil motif on both sides; collection name Vignette on reverse, edition number optional. Actual alloy/finish and final motif unconfirmed. Current code bump map is a placeholder; aim for true engraved relief, not a printed line. Keep it flat and in the negative space below dice pouch.
- Current accessory wells in tray-local coordinates (x,y,w,h,depth): guides (-67,37,208,146,12), pouch (109,57,124.5,104,25), coins/collectible (109,-38,124.5,78,5), optional sticks (0,-94,342.5,30,8). Base 2.5 mm. Validate nonoverlap, clearances, support and real extraction. Some shapes/compartments are simplified rectangular placeholders. Check all physical props remain within wells and below lid.

## 8. Page roadmap and editorial photography

Existing candidate section order: hero Vignette; The Set; The Details (`#end`); The System (`#system`); The Presentation (`#presentation`); The Gathering (`#gathering`); purchase/specs (`#purchase`); FAQ (`#questions`); footer. Preserve continuous dark navy hero and set, then alternate calmer warm ivory editorial and walnut/dark forest/night backgrounds. Do not make every section sticky. The Details: macro engraved face, supported stacked profile, reverse deboss. The System: representative tile-family arrangement, ultimately a complete organized product overview, not a fake inventory. The Presentation: closed box, accessory reveal, tile reveal, ideally a cinematic opening/removable tray sequence in the same rendering engine; current candidate renders still views, not a complete animated unboxing. Gathering: mid-century editorial scene and ritual of play; current text-only section is not final. Consider licensed/owner-supplied lifestyle imagery or original artwork for a distinct editorial chapter; no fabricated product photography. Purchase: confirmed specs, Amazon CTA only when real listing available, FAQ and real footer/logo. No fabricated reviews or shipping/return promises.

## 9. QA release gate (mandatory every change)

Owner wants two full self-review loops before any preview is called ready. The owner art-directs, not debugs. Unslop review required for all future code; use provided skill source, read SKILL.md, reference/web.md, reference/profiles.md, and `.unslop-anything/chart.md`. Apply detector plus contextual judgment. Keep intentional tracked labels and artistic lighting if appropriate; report findings. Avoid unrelated refactors and preserve user-authored content.

**Loop 1:** inspect source, run actual WebGL in browser; capture hero (0/500/1000), five reverse angles (800/850/900/950/975), orbit entry/travel/release, all macro/packaging views, full page and controls. Check correct artwork, radii, shared seams, local occlusion, transmission, camera composition, overlap vs real intersections, shadow support, highlights and logo clearance. Correct defects. **Loop 2:** rebuild corrected revision, capture new evidence, compare with baseline/reference, fix remaining discrepancies, rerun automated checks; inspect results personally. If further defects remain, repeat. Do not declare two loops done from two identical runs. A green CI or numerical contrast threshold is not photographic acceptance.

Automated QA checks: WebGL renderer, no console/page errors, loaded set, actual progress, front/reverse recess and fillet, cavity sample count, reverse unpainted, hero/collection light phase, projected logo clearance, orientation, orbit continuity, positive physical separation and controlled visual overlap, sticky release, image contrast, 160 capacity and tray dimensions, FAQ/footer. Current workflow runs Chromium SwiftShader mobile emulation 390×844 and 360×640, not native Safari. Add real desktop 1440×900 and intermediate/mobile sizes, reduced motion, keyboard, touch and actual iOS Safari/device performance. Desktop changes need verification too. Test browser resize, reverse scroll, asset failures and context loss/fallback. Run against actual code, not generated images. Record tested SHA, evidence paths, what changed and what remains blocked. Save screenshots and logs locally under `qa/`; never commit secrets or unapproved previews.

Latest actual browser evidence: `qa/OTTO_handoff_latest_QA.jpg` and two full artifact ZIPs, `github-actions-artifact-16005164125.zip` (phone) / `16004664687.zip` (compact), plus extracted JSON. Both failed after five stills, missing covered/open. These are screenshots of tested code, not a new release. Earlier run 47666766707 failed on screenshot timeout; updated candidate reads canvas PNG directly. Do not treat old screenshots as proof of new work.

## 10. Local setup, tools and next milestones

Use `setup.sh` (macOS/Linux/WSL, bash) from extracted bundle; it clones pinned code, separate baseline, copies this brief/assets/skill into `.handoff` and `.claude/skills`, installs exact QA deps and Chromium. See README and `.env.example`. `run-qa.sh` extracts the actual JS regression from the current workflow and runs both mobile profiles locally. This is only a convenience runner, not yet executed end-to-end here; verify on your system. It routes pinned CDN scripts to npm packages during QA. Normal browser still uses CDN scripts and Google Fonts; internet required unless you explicitly vendor dependencies. Native local GPU browser preferred for visual realism; CI SwiftShader can be slow. Use browser DevTools, Playwright screenshots, and image inspection. Firecrawl optional for public reference site research, not a replacement for browser/interaction testing. No Firecrawl service, Figma MCP, React, Threepipe, or other agent plugin required to run current page. Do not install unnecessary libraries just because they were previously considered.

Order: recover full artwork registry → fix packaging rendering and physically check fit → improve macro/box/tray light/geometry/film and genuine engraving → run two corrective visual loops → owner review of actual local candidate → finish Gathering, conversion and real packaging assets → desktop/native iOS and final QA → owner-approved deployment. Product inventory, supplier packaging details, final accessory design, price, purchase URL and real lifestyle assets remain open. No final code has been pushed to main in this handoff. Work only on the candidate, and report decisions made without explicit guidance.

### External documentation and reference URLs
- Three.js: https://threejs.org/docs/
- GSAP ScrollTrigger: https://gsap.com/docs/v3/Plugins/ScrollTrigger/
- Playwright: https://playwright.dev/docs/intro
- Claude Code: https://code.claude.com/docs/en/overview and https://code.claude.com/docs/en/settings
- Unslop: https://github.com/erkamyaman/unslop-anything (CI pin `d215579afbd14c100fc141a4fc18e7abf2278164`; supplied ZIP included)
- Motion reference: https://www.fragment.im/
- Packaging reference: https://mahjongatelier.com/products/nordika
