> OWNER AMENDMENT, 2026-12-08 (supersedes the 2026-12-07 "no fourth layer"): bronze is a thin fourth layer between navy and amber with the full tile outline and 2 mm corners, flush with the sides like the other layers. Overall size unchanged (22.225 x 31.75 x 14 mm); ivory and navy stay 4.667 mm; amber gives up the bronze's thickness (render: bronze .3 mm, amber 4.367 mm). Bronze and amber thicknesses, and whether exposed bronze can be finished at the edge, are factory questions.

> OWNER AMENDMENT, 2026-12-07: the back layer is transparent AMBER acrylic, not warm clear. Geometry is unchanged: three equal layers, bronze stays a thin coating, no fourth layer. Wherever this document says "warm clear" or "clear acrylic", read amber. Current code values: `glass` attenuation colour `#eb9a45`, distance 20; `glassEdge` distance 8 with emissive `#a8500f` at .3; `reverse` distance 15.

# Otto Mahjong / Vignette

Master tile geometry, material, lighting and rendering specification

Technical handoff for Claude Code and other local coding agents
Snapshot: 2026-12-06. Revision: V4, material-17 accessory-tray candidate.
Scope: the playing tile, its original artwork, real-time hero, collection motion, and photographic close-ups. Packaging is included only where it affects tile rendering. This supplements the earlier HANDOFF.md, not replaces it.

Read first: authority and confidence

• LOCKED: owner-approved product dimensions, three-layer construction, artwork and visual requirements. Do not alter without approval.
• CODE: exact parameters read from the pinned GitHub source. These reproduce the current implementation; they are not all owner-approved physical manufacturing values or visually final.
• OPEN: unfinished visual, engineering or QA issue. Do not hide it or present it as completed.

The established V4 browser implementation is the visual authority. The approved SVG archive and original Otto logos are the artwork authority. Concept images (including AI-generated hero and packaging references), competing Mahjong designs and historical Otto versions are NOT artwork or manufacturing authorities. Use the older brand guide only where it does not conflict with the latest decisions. The owner wants actual 3D code, not a generated image substituted for an interactive render. Preserve the existing work, do not start from a blank theme or replace the hero.

1. Exact source of truth and reproducibility

Repository: https://github.com/ottomahjong/website

|Role                                          |Ref                                       |
|----------------------------------------------|------------------------------------------|
|Active continuation branch                    |`otto/packaging-editorial-candidate`      |
|Pinned candidate commit                       |`09dd5e63ed7a3c230b8e06c4a1890193cfa1a25c`|
|Established V4 branch                         |`claude/otto-tile-studio-aEiRd`           |
|Pinned visual baseline                        |`bec0775c8d545648c645f5ca2af233700f9bf29c`|
|Latest tested candidate SHA (failed packaging)|`6dc2dccd6a2750f160671777d08a3a7f7051524b`|
|Candidate `index.html` Git blob               |`98edacf8e0fe154293c4cbb733ba688d28fd4caf`|

• Exact tile renderer, pinned candidate
• Pinned baseline tile renderer
• Editorial close-up renderer
• Packaging model
• Candidate QA workflow
• Standing design and QA chart
• Current preview URL. Exact deployed Pages commit was not verified; use the pinned baseline worktree for repeatable comparison.

The prior handoff ZIP contains setup.sh, run-qa.sh, .env.example, CLAUDE.md, approved assets, original guides and screenshot evidence. After setup, paths are under .handoff/. This specification can be placed at .handoff/OTTO_Tile_Rendering_Specification.md and referenced from CLAUDE.md. No site environment variables are required. Current runtime: plain HTML/CSS/JS, Three.js 0.160.1, GSAP and ScrollTrigger 3.12.5. Playwright 1.57.0, Node 22 in QA. No React, Rapier, Threepipe, Blender or path-tracing dependency in the actual V4. Earlier experiments with those tools are historical. Motion is authored, not a rigid-body physics simulation.

2. Locked physical geometry (millimetres)

|Parameter                    |Exact value           |Notes                                                 |
|-----------------------------|---------------------:|------------------------------------------------------|
|Width X, `W`                 |22.225 mm             |0.875 in                                              |
|Height Y, `H`                |31.75 mm              |1.25 in                                               |
|Thickness Z, `T`             |14 mm                 |0.5511811 in                                          |
|Outer plan corner radius, `R`|2 mm                  |0.0787402 in                                          |
|Exterior face-edge bevel, `B`|2 mm                  |Rounded transition, not a sharp chamfer               |
|Layer thickness, `L`         |14/3 = 4.6666666667 mm|UI rounds to 4.667; use exact division in geometry    |
|Nominal planar face width    |18.225 mm             |W minus 2B                                            |
|Nominal planar face height   |27.75 mm              |H minus 2B                                            |
|Engraving safety inset       |2.5 mm                |Minimum from outer silhouette                         |
|Safe artwork envelope        |17.225 × 26.75 mm     |Keep all engraved marks inside                        |
|Visible artwork height       |24.119 mm             |Same for all nonblank faces                           |
|Top/bottom padding           |3.8155 mm each        |Measured from full outer height                       |
|Artwork width                |Original aspect ratio |Varies per tile; never stretch                        |
|Dragon frame outer radius    |1.5 mm                |Only RedDragon, GreenDragon, SoapDragon border artwork|

These values supersede old 20.32 mm-width or 16 mm-thickness prototypes. Do not round the physical artwork height to 24.10 mm without approval. A true blank is unengraved; Soap is an engraved dragon design, not a blank.

2.1 Local coordinate system and continuous profile

Tile center at (0,0,0). X is width, Y height; positive Z points out through ivory, negative Z out through the reverse.

                +Z  FRONT / IVORY
  +7.000000     ┌─────────────────────┐  exterior face, engraved inward
                │     ivory acrylic   │  4.6666667 mm
  +2.333333     ├─────────────────────┤  flush seam
                │      navy acrylic   │  4.6666667 mm
  -2.333333     ├─────────────────────┤  bronze underlay at this interface
                │ warm clear acrylic  │  4.6666667 mm
  -7.000000     └─────────────────────┘  exterior reverse, mark engraved inward
                -Z  REVERSE

This is ONE continuous rounded outer solid divided into three equal material regions. It is not three separately rounded pillow-shaped blocks. The two internal seam planes are not beveled or rolled over. No gap, double rim, bulge, misaligned edge, protruding copper foil or white border along seams. The bevel runs only at the two exterior faces, beginning at |z| = 5 mm. Interior cross sections share W/H/R. In assembled state the root/spin/layer hierarchy has zero layer offsets. When exploded, separate the same geometry along local Z; rejoin without scaling or changing thickness per layer. Uniform display scaling is allowed, not nonuniform distortion of product dimensions.

2.2 Exact mesh generation in V4 [CODE]

perimeter(z) uses a rounded rectangle whose half-extents and radius shrink through the exterior bevel:

const W=22.225, H=31.75, T=14, R=2, B=2, L=T/3;
t = Math.max(0, Math.abs(z)-(T/2-B));
inset = B-Math.sqrt(Math.max(0,B*B-t*t));
a = W/2-inset; b = H/2-inset;
r = Math.max(.015,R-inset);

The .015 mm lower bound is a mesh robustness choice, not a new physical corner radius. Four quadrant arcs each use 12 samples (48 perimeter vertices); angular increment PI/22 across each quadrant. geo(lo,hi) uses 29 axial rings (28 subdivisions), shared UVs (x/W+.5,y/H+.5), manually specified bevel normals and separate planar-cap normals. Axial normal component clamp((abs(z)-(T/2-B))/B,0,1) with sign(z); horizontal magnitude sqrt(1-vertical²). Material groups: side=0, negative-Z cap=1, positive-Z cap=2. geos ranges [L/2,T/2], [-L/2,L/2], [-T/2,-L/2]. shells omit the exterior front cap (group 2) and exterior reverse cap (group 1), replacing them with actual recessed surface meshes. Never leave both original flat cap and relief cap visible, causing z-fighting or occlusion of grooves.

recessedCap() samples the artwork height field bilinearly in tile physical coordinates. Its rectangular interior half-extents are W/2-B-.065 and H/2-B-.065. A flat perimeter ring connects to the shell. The outside boundary is held at zero recess. Positive-Z artwork cuts go toward negative Z, negative-Z mark cuts go toward positive Z: z = sign*T/2 - sign*depth*maskValue. Winding is reversed for the back. Mesh normals, bounding box and bounding sphere are recomputed. This geometry must always remain inside the outer tile volume. Check narrow paths, corners and ring transition at grazing angles.

3. Original artwork, exact scaling and integrity

LOCKED: OTTO_Tiles_R1.5.zip is the master library. Original input: Otto_Tiles_Renamed(2).zip. In this handoff the archives were opened and their SVG contents compared byte-for-byte: both contain 60 designs; 57 are byte-identical; ONLY RedDragon.svg, GreenDragon.svg, SoapDragon.svg differ. No missing files. Master ZIP SHA-256:

51f28c7d9f31b58dd97550c13a005f63e21ca18b6e978a63eae80f027d846095

Original ZIP SHA-256: c699cb6b3a5ee9d2852ac4c23539283c0ce71edee5d746cbc420fc599262294e.

3.1 All source names (case-sensitive)

|Family                  |Files                                                           |Count |
|------------------------|----------------------------------------------------------------|-----:|
|Craks                   |`1Crak.svg` through `9Crak.svg`                                 |9     |
|Bams                    |`1Bam.svg` through `9Bam.svg`                                   |9     |
|Dots                    |`1Dot.svg` through `9Dot.svg`                                   |9     |
|Winds                   |`NorthWind.svg`, `EastWind.svg`, `SouthWind.svg`, `WestWind.svg`|4     |
|Dragons                 |`RedDragon.svg`, `GreenDragon.svg`, `SoapDragon.svg`            |3     |
|Flowers                 |`Flower1.svg` through `Flower8.svg`                             |8     |
|Alternate stroke flowers|`FlowerStroke1.svg` through `FlowerStroke8.svg`                 |8     |
|Jokers                  |`Joker1.svg` through `Joker10.svg`                              |10    |
|**Total artwork files** |**60**                                                          |**60**|

The asset count is not the physical tile count. The set has 160 physical tiles, four shrink-wrapped packs of 40. Exact distribution of every artwork variant across packs is not finalized. Do not assume every alternate artwork is manufactured. The blank is not an extra SVG in this archive.

3.2 Colors and specific graphic details

Original SVG colors verified from archive: #171839 (navy), #a56e54 (bronze/copper artwork), #31633d (green), #fff where authored. These are artwork colors, not the metal material or site UI palette. Retain paths and letterforms; no font substitution, auto-tracing, resizing of individual symbols, recoloring, Chinese characters, generic Joker face, or competitor art. Joker1.svg is the hero: nine diamonds, eight navy and center bronze, navy JOKER lettering. The approved graphic is not a jester or a playing-card figure. For all dragons: only the frame outer corners were modified to a 1.5 mm rounded radius at physical artwork scale; inner curves were adjusted to retain stroke thickness, all other design characteristics preserved. Do not apply this radius to tile body corners (2 mm) or other artwork. Proofs: OTTO_Dragon_Corner_Proof.png, OTTO_safe_area_guides.png, OTTO_all_60_flat_faces.png, OTTO_equal_height_all.png.

3.3 Artwork placement algorithm [CODE]

face(name,detail=1024) uses SVG source, not a screenshot. It reads original viewBox ratio, rasterizes at 1200 px source height for hero or 800 for other detail levels. Visible bounds are pixels with alpha > 15 and any RGB channel < 245; crop those bounds (not the full artboard) and fit visible height 24.119 mm with width computed from cropped pixel aspect ratio. Center at tile XY origin. Canvas width = detail, height = round(detail*H/W) (1024×1463 hero; 512×731 collection). Albedo background #f0e4cf. Separate transparent coverage canvas derives paint coverage from SVG alpha. UVs span full tile silhouette, not only flat face; preserve this mapping when changing mesh or renderer. Albedo texture in sRGB, noncolor masks in data space; anisotropy capped at 8 or GPU maximum. Verify safe inset numerically on every source after import.

OPEN import subtlety: some authored SVGs include white fills. Current bounds detection excludes white pixels, but paint coverage uses alpha irrespective of color. Do not blindly remove white shapes or change mask semantics; inspect the source and compare against approved proofs for each affected face. Validate artwork aspect ratios and antialiasing; avoid raster-based drift in manufacturing vectors. Full source SVGs remain master.

3.4 Runtime registry and logo

vignette-v4/assets.js initial compressed asset map; vignette-v4/set-assets.js lazy supplementary map. prepareSet() inflates base64/gzip with DecompressionStream, optionally checks SHA-256 0787f3505c27aee229edbb4083e314a27948de7794e221b7f7400617b901745f for the current supplemental decompressed payload, merges into art. This subset is NOT the complete archive. Packaging currently fails on missing 2Bam. Build full auditable registry from .handoff/assets/tiles/; do not fill missing entries with substitutes. Update integrity hash if payload changes and verify all requested names before rendering. Keep initial load lean.

Original branding files: Otto Mahjong Logo@4x.png (465×158 RGB), Otto Mahjong Mark.png (212×212 RGB). Runtime uses packed art.logo and art.mark. Use exact supplied logo and monogram; no approximation. The reverse mark is not printed on top, not a floating graphic, not engraved into the metal behind acrylic. Original PNGs are RGB, so do not assume transparency in the source; runtime mask uses actual coverage/luminance. Use original mark at center of reverse; current render size 64% of full width (14.224 mm square), mirrored horizontally on its source canvas to appear correct from the negative-Z side. Do not change logo scale or orientation without visual comparison. See Section 5 for relief.

4. Material stack and exact PBR parameters

The objective is the feel of a real polished acrylic Mahjong tile, not a matte plastic icon or a metallic block. Every material must respond differently to lighting. Product color and finish are locked direction; numerical material properties below are [CODE], not measured optical or supplier specs.

4.1 Ivory face / shell and navy core

|Property             |Ivory shell         |Midnight navy core  |
|---------------------|-------------------:|-------------------:|
|Material class       |MeshPhysicalMaterial|MeshPhysicalMaterial|
|Color                |`#f0e4cf`           |`#171839`           |
|Roughness            |.24                 |.21                 |
|Clearcoat            |.28                 |.32                 |
|Clearcoat roughness  |.20                 |.17                 |
|Specular intensity   |.55                 |.48                 |
|Environment intensity|.68                 |.72                 |
|IOR                  |1.49                |1.49                |
|Metalness            |default 0           |default 0           |
|Transmission         |default 0           |default 0           |

Ivory exterior must be warm off-white, polished but not blown out. Navy is a solid opaque midnight acrylic, not black, glass or metal. Smooth, flush edges. Highlight the navy core at the exploded stage so its true thickness is visible.

4.2 Glossy engraved paint (front cap)

The paint is glossy inside an actual recess, not a matte printed decal, no raised lettering. Paint-filled floor should catch its own moving highlights; cavity walls show visibly directional shadows and a bright opposite edge. The front cap material clones ivory then sets color white, uses SVG albedo map, roughness=1 multiplied by roughness map, clearcoat=.78, clearcoatRoughness=.095, specularIntensity=1, envMapIntensity=.85. Coverage m=alpha/255 determines data maps:

|Map                     |Formula at pixel        |Fully covered paint / bare ivory                                          |
|------------------------|------------------------|--------------------------------------------------------------------------|
|Roughness RGB           |`68-39*m`               |29/255=.113725 / 68/255=.266667                                           |
|Clearcoat RGB           |`round(255*(.38+.62*m))`|1 / about .38 (times .78 base)                                            |
|Specular intensity alpha|`round(255*(.58+.42*m))`|1 / about .58                                                             |
|Height helper RGB       |`190-92*m`              |98 / 190; current code creates map but uses actual mesh/profile for relief|

Do not carry forward the earlier shader which suppressed paint reflections (previous roughness about .53). The visual improvement explicitly requested by owner was sharper glossy paint, stronger shadow contrast and highlights across dark navy/bronze/green shapes. Preserve albedo color; brighter light must not turn navy pale gray or bronze into orange print. No fake uniform outlines as a substitute for cut walls.

4.3 Warm clear acrylic reverse and bronze underlay

|Property                  |Clear acrylic shell (`glass`)|Bronze underlay (`bronze`)          |
|--------------------------|-----------------------------|------------------------------------|
|Material class            |MeshPhysicalMaterial         |MeshStandardMaterial                |
|Base color                |`#ffffff`                    |`#ac7352`                           |
|Metalness                 |default 0                    |1                                   |
|Transmission              |1                            |0/default                           |
|IOR                       |1.49                         |not applicable                      |
|Roughness                 |.065                         |initialized .22, **overwritten .32**|
|Thickness for transmission|L = 4.6666667                |none                                |
|Attenuation color         |`#eb9a45` (amber, was `#f7c99c`)|none                                |
|Attenuation distance      |20 scene units (was 35)      |none                                |
|Clearcoat                 |.12                          |not applicable                      |
|Clearcoat roughness       |.095                         |not applicable                      |
|Environment intensity     |.87                          |.68                                 |
|Sidedness                 |FrontSide                    |DoubleSide                          |

The bronze is a very thin reflective coating under the clear rear layer at the navy/clear interface. It is NOT an additional thick layer, opaque copper exterior, bronze-painted cap, or foil around the perimeter. coating() builds a planar triangle fan at z=-L/2-.012 (about -2.345333 mm); .012 mm is a render offset, NOT a confirmed coating thickness. 256×256 procedural roughness texture: grayscale 178 + sin(x*1.71+y*.019)*8 + sin(x*.37+y*.003)*4. Effective base roughness multiplier .32 × map, nominal about .2234 at map midpoint. The initialized .22 alone is not effective runtime setting. Keep microtexture restrained; avoid conspicuous woodgrain stripes or fake brushed texture taking over the logo. The clear edges should reveal thickness, warm light transmission and moving refraction, not white opaque bars. The reverse must read as clear acrylic OVER bronze, including edge-on and backlit angles.

4.4 Reverse outer cap

reverse clones glass; roughness=1 with mapped roughness .075+.105*v (v=normalized depth from distance field). Thus polished surrounding cap .075, groove floor up to .18. clearcoat=.22, clearcoatRoughness=1 with same roughness map, envMapIntensity=.87. No pigment in monogram. The owner allowed bronze paint infill as a fallback if the blind mark could not be made convincing, but it was NOT applied; the current design remains unpainted blind deboss. Do not switch material construction by default. The mark must show natural recessed highlights and shadows as light moves across it, not vanish in a bright reflection or become black printed line art.

5. Engraving: physical relief and cavity shading

5.1 Values, not factory tolerances

|Parameter                                     |Front artwork             |Reverse Otto mark|
|----------------------------------------------|-------------------------:|----------------:|
|Direction                                     |inward from +7 mm         |inward from -7 mm|
|Maximum intended render depth                 |.43 mm                    |.55 mm           |
|Deepest coordinate at full depth              |+6.57 mm                  |-6.45 mm         |
|Rounded shoulder transition (fillet parameter)|.095 mm                   |.125 mm          |
|Hero mesh nominal sampling step               |.045 mm                   |.045 mm          |
|Collection face mesh sampling step            |.085 mm                   |shared .045 mm   |
|Profile texture width                         |1024 hero / 512 others    |1280             |
|Profile texture height                        |proportional to H/W       |1829 px (rounded)|
|Pigment                                       |Glossy original SVG colors|None             |
|Cavity sample count                           |18                        |18               |

OPEN manufacturing: these recess depths and fillets were adjusted to exaggerate and improve readability in render. They are not approved CNC/laser tool dimensions, groove tolerance, paint film thickness, acrylic alloy, coating process or production spec. The term fillet here denotes a smooth distance-field shoulder, not a precisely circular machined radius. Validate real production samples. Preserve front/reverse cavity intent even if a better geometry or shading implementation is later approved.

5.2 Rounded cut profile [CODE]

cutProfile() computes approximate interior distance to boundary with two chamfer passes (orthogonal cost 1; diagonal sqrt(2)), threshold coverage .5. Convert distance to millimetres mm=max(0,(field-.5)*W/w). Set t=min(1,mm/fillet) and v=t*t*(3-2*t). R channel = round(255v) normalized depth; G channel = round(255v*(.22+.78*exp(-mm/.48))) for local occlusion; B=0, A=255. This produces an inward rounded shoulder with flat or rounded groove floor depending on line width. Use same method on both faces. Reverse coverage uses source alpha × min(1,max(R,G,B)/100), and original mark is mirrored in its own canvas before mesh creation. Front uses vector alpha. The old abrupt cut was visibly jagged at glancing angles, and the original reverse emboss read flat. Do not revert to a single flat normal map, black outline, or raised emboss. Mesh step and mask sampling must be fine enough to avoid stippled edges or stair-stepping.

5.3 Direction-dependent cavity visibility [CODE]

cavityMaterial() adds Three.js onBeforeCompile shader hooks. Cache key otto-cavity-visibility-v2-set-wash. Vertex transforms world light and spot direction into local tile axes by normalized modelMatrix columns, flips Z for rear side, interpolates vCutUV and vCutLight. Uniforms: uCutHeight, uCutDepth, uCutSide, uCutLight, uCutSpot, uCutSpotMix, uSetWashDir, uSetWashMix. Cavity effect must respond to rotation, not baked light printed onto the tile.

Fragment core as implemented:

vec2 field=texture2D(uCutHeight,vCutUV).rg;
float d=field.r*uCutDepth,occ=0.0;
if(d>0.012){
 vec3 l=normalize(vCutLight);
 if(l.z>0.025){
  float dt=max(0.028,d/(max(l.z,0.075)*16.0));
  for(int j=1;j<=18;j++){
   float t=float(j)*dt,ray=d-l.z*t;
   if(ray<=0.0)break;
   vec2 coord=vCutUV+l.xy*t/vec2(22.225,31.75);
   float surface=texture2D(uCutHeight,coord).r*uCutDepth;
   occ=max(occ,smoothstep(0.025,0.085,ray-surface));
   if(occ>0.995)break;
  }
 }else{occ=0.75;}
}
// Before opaque_fragment, with cutVis = vec2(occ,field.g):
outgoingLight *= (1.0-0.62*cutVis.x)*(1.0-0.32*cutVis.y);

This estimates directional self-occlusion and also attenuates transmitted radiance. It is a real-time approximation, not full ray tracing or physically exact multilayer transport. The use of modelMatrix alone is a known concern for instanced packaging meshes. Check whether instanceMatrix is necessary before reusing the shader on instances. True material highlights still rely on Three.js BRDF, surface normals and light/environment. If replacing the approximation, reproduce current accepted visible shadow effect first and do not darken the whole face. No global brightness lift in lieu of actual cavity contrast.

6. Lighting, environment and optical treatment

6.1 Scene setup [CODE]

WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'}); pixel ratio min(devicePixelRatio,1.75); ACESFilmicToneMapping, exposure .86, SRGBColorSpace. PerspectiveCamera initial (36°, aspect 1, near .1, far 350), z=75; resize() sets mobile FOV 48° for width <700 and desktop 37°. Shadow map enabled, PCFSoftShadowMap. No current screen-space AO, physical DOF, ray-traced caustics or path-traced GI implementation. The custom cavity visibility is not a substitute for all optical effects. Any such future enhancements must be verified on phones and compared to the approved look.

Background: dark navy evening environment, no viewer frame. Procedural navy textile canvas 1024×640, sRGB. It is a stylized folded textile, not an actual photographed fabric. Source textile loop uses normalized u=x/1024,v=y/640; ambient exp(-((u-.28)^2/.21+(v-.24)^2/.22)); wave v-.69+.06*sin(u*8+1.5)+.027*sin(u*17-1); cloth clamp((v-.43)*2.8,0,1); fold exp(-(wave/.047)^2)+.42*exp(-((wave-.15)/.035)^2)+.30*exp(-((wave+.17)/.06)^2); fine weave amplitude .75*cloth; warm region exp(-((u-.18)^2/.055+(v-.56)^2/.08)). Preserve dark textile/evening palette and low background exposure so primary tile remains focal. Do not add distracting shapes, neon glows, or busy scenery. Earlier background and foreground decorative tiles were removed because they distracted from the hero and obstructed text. Prior depth-of-field intent applies only if decorative objects are later authorized, not a reason to reintroduce them.

Procedural equirectangular HDR-like environment: 512×256 RGBA FloatType, PMREM-generated environment map. Panel function exp(-((u-a)/sx)^4-((v-b)/sy)^4) with these centers/widths and strengths:

|Panel |a  |b  |sx  |sy |strength|
|------|--:|--:|---:|--:|-------:|
|Key k |.23|.28|.075|.17|3.6     |
|Fill f|.69|.38|.040|.16|.85     |
|Rim r |.87|.48|.018|.25|5.4     |
|Back  |.48|.36|.10 |.19|.8      |
|Strip |.04|.53|.012|.30|3.8     |

RGB radiance: red .028+k+.67*f+r+back+strip; green .035+.85*k+.85*f+.61*r+.78*back+.82*strip; blue .055+.69*k+f+.34*r+.58*back+.64*strip. Use the exact source for reconstruction. Reflection maps matter as much as direct light for a glossy transparent material. Avoid simply raising exposure: it can flatten the engraving, clip ivory and wash out navy.

6.2 Hero key/fill/rim setup [CODE]

All coordinates are world scene units unless specified. Direct light values are Three.js intensities, not supplier lighting specifications, calibrated lux or photography exposure stops.

|Light                      |Color    |Initial position                         |Initial intensity   |
|---------------------------|---------|-----------------------------------------|-------------------:|
|Key directional            |`#fff0d7`|(-35,45,45)                              |1.35                |
|Cool fill directional      |`#b2c6f5`|(40,10,30)                               |.22                 |
|Warm rim directional       |`#ffb779`|(24,-20,-40)                             |.85                 |
|Back directional           |`#f9d3b0`|(-28,35,-40)                             |.3                  |
|Ambient                    |`#9aaac4`|n/a                                      |.055                |
|Local grazing spotlight    |`#fff5e6`|initial (-24,32,35); overridden per frame|0 until frame update|
|Collection wash directional|`#fff0d8`|(48,34,43)                               |0 until collection  |

The source initially requested brighter upper-left illumination and warm rim; the owner’s subsequent instruction moved the primary front key to the right, at a slightly lower angle for stronger cavity shadows. The current effective light is upper-right; ignore stale comments mentioning upper-left. Keep distinct warm rim to reveal the acrylic edge and thin coating. Do not make illumination uniformly flat. The owner prefers obvious material detail over overly subtle light.

lightHero() defines collection=smooth(0,.20,q), reverse=smooth(.79,.98,p), front=(1-collection)*(1-reverse) where smooth is clamped cubic smoothstep. Exact dynamic parameters:

key.position = [-40+66*front+5*(1-collection)*(1-front),
                21+24*(1-collection)-5*front,
                24+21*(1-collection)-12*front];
key.intensity = 1.35+1.42*front;
fill.intensity = .22-.10*front;
rim.intensity = .85+1.80*front;
rim.position = [24+13*front,-20+28*front,-40-5*front];
// rim color lerps #ffb779 → #ffad64 by front
cornerKey.intensity = 2200*front;
cornerKey.castShadow = front>.02;
cornerKey.position = hero.root.position + [19,23,29];
cornerKey.target.position = hero.root.position + [4.5,6.5,3];
setWash.intensity = 2.25*collection;
setWash.castShadow = collection>.001;
cutSpotMix.value = .60*front;

Key values at fully front phase: position (26,40,33), intensity 2.77; rim position (37,8,-45), intensity 2.65; fill .12; spot 2200. At pure reverse before collection: key (-35,45,45), 1.35; rim .85; fill .22; spot 0. Fully in collection: key (-40,21,24), 1.35; rim .85; fill .22; wash 2.25. cutLightDirection starts from normalized key direction and lerps toward normalized (48,34,43) by .68*collection, then normalizes; spot uniform follows local spot. The earlier brightness pass used 2.03 key, 1.95 rim and 420 spot; the current values supersede them. Do not treat earlier numbers as final.

6.3 Shadow configuration

|Light     |Map  |Camera                                                            |Bias / normalBias / radius|
|----------|-----|------------------------------------------------------------------|--------------------------|
|Key       |1024²|ortho ±56 X/Y; near 1, far 180                                    |-.0002 / .035 / 2         |
|Local spot|2048²|near 12, far 105; angle .36 rad, penumbra .85, distance 0, decay 2|-.000025 / .003 / 1       |
|Set wash  |1024²|ortho ±60 X/Y; near 1, far 200                                    |-.00018 / .018 / 2        |

Key shadow is enabled when q>.001 in placeSet(). Non-transmissive meshes cast shadows; glass meshes do not cast conventional opaque shadows in current implementation; all receive shadows. This is a compromise, not complete optical shadow transport. Key/cavity shader details must show inside engraving even where ordinary shadow-map resolution is insufficient. Current known visual issues include hard or detached contact shadows and nearly opaque cap at certain angles. Verify rather than overstate realism.

6.4 The Set diagonal illumination

Latest owner request: brighten tile faces with an upper-right light covering roughly top two-thirds of each face and tapering to bottom-left. The wash must cascade across surfaces as tiles travel, while the leading tile casts real shadows onto the tile behind. It is NOT an unrelated global brightness increase or 2D glow overlay. setWash adds warm directional light only during collection; original hero illumination unchanged. Shader matches directional-light direction to normalized view-space wash vector using step(.9995,dot(...)); face UV diagonal = dot(vCutUV,vec2(.56,.44)); feather mix(.14,1.0,smoothstep(.12,.79,diagonal)); multiply that directional light’s color by mix(1.0,feather,washMatch*uSetWashMix). Hook preserves normal BRDF and shadow map calculations. The additional GLSL scope braces are intentional for Three.js unrolled light loop. Do not apply the diagonal feather to every light or bake it onto SVGs. Validate that recessed artwork still glints and stays legible in the upper-right highlight.

7. Interactive hero, exact scroll choreography and UI

7.1 Design rules [LOCKED]

One primary tile only in hero; no distracting right-side or upper-left decorative tiles on mobile. Original logo always has clear space. User must be able to spin tile in space; scrolling expands all three equal layers and reunites them, then shows reverse. Minimal projected specification callouts reveal each material. Transition into The Set is uninterrupted, the same Joker becomes the leading orbit tile, not a duplicate or jump cut. Keep the dark stage immersive, not a separate card-shaped viewer. Established copy/typography/lighting should not change merely because a later section is added. See actual baseline rather than concept rendering.

7.2 Timeline [CODE]

#story effective height 610svh, reduced motion 390svh; sticky #stage 100svh top 0, overflow hidden. heroSpan=stage.offsetHeight*(reduced?1.4:2.8). setSpan=max(1,story.offsetHeight-stage.offsetHeight-heroSpan()). Let d=max(0,-story.getBoundingClientRect().top). p=clamp(d/heroSpan,0,1); q=clamp((d-heroSpan)/setSpan,0,1+stage.offsetHeight/setSpan()). GSAP ScrollTrigger registers story top top → bottom bottom, calls sync; passive native scroll event also syncs. Native sticky layout releases when q≥1; q may continue beyond 1 as stage moves out. No independent timeline pause at boundary.

|Normalized hero progress|Behavior                                                       |
|------------------------|---------------------------------------------------------------|
|0 to .28                |Chapter 01 / FORM: Vignette. / The art of gathering.           |
|.24 to .47              |Expand smoothly                                                |
|.47 to .59              |Hold maximum separation                                        |
|.59 to .82              |Reassemble smoothly                                            |
|.28 to .78              |Chapter 02 / MATERIAL: Three layers. / One continuous form.    |
|.76 to 1                |Add half-turn (PI) to yaw, show reverse                        |
|.78 to 1                |Chapter 03 / REVERSE: Together. / Designed as one.             |
|q 0 to .10              |Hero copy and controls fade out                                |
|q .07 to .18            |The Set copy fades in; set mode threshold .04                  |
|q 0 to .115             |Followers approach ring positions                              |
|q 0 to .14              |Lead Joker blends into ring position, scale and quaternion     |
|q ≥1                    |Sticky release, continuing orbit visible; no empty section hold|

exp=smooth(.24,.47,p)*(1-smooth(.59,.82,p)). Local offsets (1-i)*exp*11.8 for ivory/core/back. At full explosion offsets +11.8,0,-11.8 mm; gap between adjacent layers 7.133333 mm (11.8 minus L); exploded outer depth 37.6 mm. Geometry retains thickness and continuous profile when closed. spin.rotation=(-.28+pitch-.36*exp, -.36+yaw+PI*smooth(.76,1,p)-.18*exp, -.26-.12*exp) in radians. Desktop idle y-bob sin(now*.0003)*.35 (zero time for reduced motion). others=[] no decorative hero tiles. prepareSet() starts when p>.35 or q>0.

Camera at z=75; viewport world height hh=2tan(FOV/2)75, width ww=hhaspect. Mobile fit: top=copy bottom relative to stage +15px; bottom=footer top relative to stage minus (18+58*smooth(.05,.65,exp)); room=max(65,bottom-top); cy midpoint. Root position x=0 mobile / .055ww desktop; y=(.5-cy/sh)hh mobile / .055hh+idle bob desktop. Mobile scale min(.77,room*hh/sh/(43+exp*19),ww/(40+exp*17)); desktop 1.06; multiply by (1-.10*exp). This is viewport composition, not revised tile size. Do not allow model to touch text or controls.

7.3 Interaction and specification labels

Pointer drag on view before q>.02: yaw += dx*.009 radians; mouse pitch += dy*.009; touch vertical-dominant drags do not rotate, native touch-action:pan-y retained. Reset yaw/pitch and seek(0); flip adds PI to yaw. Range slider 0–1000 syncs p and actual scroll offset; changing tile choice swaps front cap geometry/material without rebuilding hero root. Mobile collapses controls behind Tile controls. No generic orbit-controls UI covering the design. Preserve keyboard focus and reduced-motion support; native Safari still requires testing.

Leader lines appear when exp≥.35, hidden once q>0. Actual anchor projection from each layer’s local coordinates (W*.44,0,[L/2,0,-L/2][i]). Dot radius 2px. Opacity min(1,(exp-.35)*2.5). Desktop sorts points by projected y, labels at x=.73w and y=(.33+.15j)h. Titles/detail: Ivory acrylic / Engraved + paint-filled · 4.667 mm; Midnight navy / Solid acrylic · 4.667 mm; Warm clear acrylic / Bronze underlay · 4.667 mm. Mobile simplified Ivory acrylic, Navy acrylic, Clear acrylic; 4.667 mm; x=(.18+.32j)w, baseline near controls (footer top minus 43px). Keep label text off the geometry and avoid crossing lines through copy. Specs bar: W 22.225 mm, H 31.75 mm, T 14 mm, R 2 mm, 3 × 4.667 mm. Do not put explanatory paragraph inside model area.

7.4 Frame budget

Frame throttle 45 fps (1000/45 interval), skip document.hidden; candidate additionally skips if stage bottom≤0. On mobile (≤700px) or reduced motion, render only dirty frames. The user previously reported abrupt tile appearance near reassembly; protect single timeline, no duplicated decoration visibility transitions, no pop from lazy loading, no offscreen animation starving detail renders. Recheck resizing, pointer events, reverse scroll, orientation changes and device loss. Native iPhone framerate is not verified by Chromium QA.

8. The Set: shared ring, perspective and tile spacing

Owner reference is fragment.im (silver objects following a common orbital ring). Adapt spatial alignment and light/shadow rhythm, not Fragment branding, silver material or tile designs. All tiles remain intact, mostly face-forward with tangent-aligned slight rotation. No independently tumbling tiles, no face/reverse flipping train, no intersections. Slight overlap in screen projection is desired for depth, and genuine shadow cast from tile in front onto tile behind. Do not confuse overlap with physical collision. Hero Joker should join before followers wait; user specifically eliminated long pause. Continue repeating tiles as Soap enters, and let section scroll up while tiles are still visible. Mobile: lower full arc below header logo, preserve copy clear space and no decorative tiles on right in hero.

8.1 Exact ring parameters [CODE]

fan=[hero] then seven families; repeatFan is one clone of each, 16 pooled objects. Main order Joker, Flower, Wind, Crak, Bam, Dot, Dragon, Soap. Variant pools: Joker1 initially; Flower1/Flower2; NorthWind/EastWind/SouthWind; 1Crak/5Crak; 1Bam/5Bam; 1Dot/5Dot; RedDragon/GreenDragon; SoapDragon. Each pool chooses randomly once. If viewer selects non-Joker hero, swap corresponding family slot to Joker1, maintain eight distinct family records. Repeated objects share current front material/geometry. No blank in this animated train.

join = smooth(0,.14,q);
arrival = smooth(0,.115,q);
u = max(0,q-.035); ramp=.105;
travel = u<ramp ? u*u/(2*ramp) : u-ramp/2;
phase = .25+(6.35-.25)/(.965-ramp/2)*travel;
radius = ww*(mobile?2.20:1.40);
interval = mobile?.145:.143;
baseScale = mobile?min(.62,ww*.335/28,hh*.30/39)
                  :min(.83,ww*.195/28,hh*.36/39);

Desktop plane D=normalize(.81,-.42,-.41), E=normalize(.42,.81,0). Mobile slope=.18 if stage height/width<1.95 else .26; D=normalize(.87,-slope,-.41), E=normalize(slope,.87,0). Plane normal cross(D,E). Center (0,hh*(mobile?.10:.15),4) - radius*E. Slot recycling slot=i+max(0,ceil((phase-9-i)/slotCount))*slotCount. theta=(slot-phase+(i===0?0:3*(1-arrival)))*interval. Target = center + radius*sin(theta)D + radiuscos(theta)*E. Target quaternion Euler (-.34+.13*theta,-.48+.28*theta,.15+.18*theta). Lead uses position/scale lerp and quaternion slerp with join; others set directly. All layer positions zero. Culling outside visible arc: |theta|<1.35 and projected bounds intersect screen, q>0 lead/q>.001 others. One lead identity UUID maintained across transition. Infinite visual stream via recycling, not unlimited object allocation.

8.2 Acceptance and diagnostic attributes

data-setBounds contains projected bounding-box corners and slot/depth; data-logoBottom measures real header logo bottom in stage pixels. Mobile QA checks bounds below logo plus 8 px after join. setGap screen horizontal gap, setOverlap projected horizontal intersection fraction if vertical bounds overlap. setClearance current separating-plane test along previous tile face normal (positive means separation along that axis; not full general collision solver). setFacing, setOrbit, leadIdentity, join, arrival, orbitPhase, leadScale, leadVisible, soapVisible, loopVisible, poolCount, release, orbitVisible, setCount, setRecesses, setIntact, setProgress are regression diagnostics. Confirm orbital motion on forward and backward scroll; check full silhouette in mobile and compact browsers, not just center points. When fixing a defect, do not undo prior logo clearance or add a delay to hide it.

9. Macro photography using same real meshes [CODE / OPEN]

product-details.js captures actual Three.js renders to canvases in normal-flow editorial sections. Not image generation. Uses cloneTile() resetting root transforms, spin quaternion and layer offsets, optional high-detail front cap. Shares live environment and renderer; separate studio scene and lights. Current candidate corrects previous cramped crop, reverse exposure and stack gaps; photographic acceptance is still open. Exact camera and object placements:

|Shot     |Tile setup                                           |Camera position|Look-at|FOV|
|---------|-----------------------------------------------------|---------------|-------|--:|
|engraving|Joker center, z rotation -.12                        |(17,-11,57)    |(0,0,3)|36°|
|profile  |3 intact tiles (-2,1,-14), (0,0,0), (2,-1,14)        |(60,-42,67)    |(0,0,0)|40°|
|reverse  |Joker center, z rotation -.12, y rotation PI         |(18,-12,47)    |(0,0,4)|35°|
|family   |8 tiles in 4×2 layout, x spacing 23.6, y spacing 33.1|(8,-20,139)    |(0,0,0)|35°|

Floor z=-7 for single/array tiles, -21 for profile; support contact needs visual confirmation. Surface color warm neutral #cbb89c, family walnut-inspired #594334, packaging dark #25232b. Ground MeshStandardMaterial roughness .89, metalness 0; plane 480² tile shots or 2000² packaging. Studio key #fff1df, intensity 2.5 or 3.0 reverse, position (40,48,38), packaging ×7. Shadow map 1024²; extent ±40, ±75 family, ±340 packaging; near 1; far 230 or 1400 packaging; bias -.000055, normalBias .009 or .04 packaging. Warm rim #ffbf83 1.5 at (-35,14,18); fill #e1d8c8 .42 or .85 reverse at (-30,-15,30); ambient #c5b7a6 .12. The macro ‘rim’ is effectively on camera side; label does not establish physically correct rim orientation. Review highlights, no floating objects, contact and material behavior.

Area-light approximation: five samples for tile shots (center plus four diagonals of ±6 scene units); three for packaging (center and two diagonal positions at ±36). Move key and update cut-light direction for each sample, render, composite with alpha=1/(i+1). This averages output images, not a physically correct linear HDR light integral or path tracer. Capture uses DPR 1; hero gallery first shot 960×600, other tile shots 800×600; restore renderer size, DPR, uniform values and mark dirty; skip hero redraw when offscreen. Queue serializes capture; IntersectionObserver rootMargin 240px 0px. Pixel contrast test samples every 113 pixels, minimum range 12; sufficient to detect blank images, not realism. Prefer much higher fidelity for stills once asset failure resolved; physical optical rendering may require approved pipeline changes, not simply increasing lights.

Macro visual target: visible recessed wall and separate paint floor, realistic acrylic thickness, glossy controlled specular reflection, actual supporting surfaces, soft near-contact shadows, plausible refraction/absorption, no rough or broken mark edges. Reverse should be readable through multiple lighting angles, not just one favorable exposure. Never use stock or generated tile images as evidence. No packaging close-up may use competitor artwork.

10. Revision history and owner feedback to preserve

|Revision / request              |Reason and final direction                                                                                                                                                                                                              |
|--------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
|Early rounded layer model       |Looked like separate pillows; replaced with one shared silhouette and external-only bevel.                                                                                                                                              |
|Tile geometry and artwork sizing|Updated to W22.225 H31.75 T14, R2/B2, three equal layers; exact visible art height 24.119, safe inset 2.5.                                                                                                                              |
|Dragon frames                   |R1.5 outer border only for red/green/Soap, original typography/placement/color preserved.                                                                                                                                               |
|Early hero decoration           |Decorative tiles overlapped title and distracted on phones. Remove entirely from hero; introduce families in The Set.                                                                                                                   |
|Cavity relief                   |Artwork and mark too flat, wanted obvious recess, not raised. Render depth increased .32→.43 front, .44→.55 reverse.                                                                                                                    |
|Material-10 / 11                |Brighter key and warmer rim; glossy paint floor .53→.11 approximate roughness; spotlight shadow-casting intensity increased 420→2200.                                                                                                   |
|Material-12                     |Key moved to right and lower angle. Reverse cut rounded .125 mm, finer mesh .045, larger 1280 texture; retain blind mark.                                                                                                               |
|Material-13                     |Owner still saw flat grooves. Shared distance-field rounded cut on front (.095) and reverse (.125), light-direction-dependent 18-sample visibility. This produced the stronger engraving effect owner praised.                          |
|Material-14                     |Faces in collection too dark. Add upper-right wash 2.25, diagonal feather to lower-left; retain existing cavities and cast shadows.                                                                                                     |
|Material-15                     |Lower mobile arc and add editorial macro/family views. Later user required two visual QA passes before showing.                                                                                                                         |
|Material-16/17 candidate        |Repair supported stacks, improve crop/reverse lighting, sampled penumbras, use same engine for packaging, correct 160-tile layout and tray. New package covered/open views fail missing art registry. Do not regress hero or collection.|

This is a consolidated chronology of the visible decisions and code, not a claim that every intermediate commit had passed tests. Latest owner acceptance was of the strong engraving effect, not all subsequent stills, physical manufacturing dimensions or every current rendering angle.

11. QA evidence, known limitations, and release requirements

Latest known actual browser test: https://github.com/ottomahjong/website/actions/runs/47690914773. Both phone 390×844 and compact 360×640 Chromium emulations failed packaging. Earlier baseline functional test: https://github.com/ottomahjong/website/actions/runs/47659616007. In prior handoff bundle qa/phone-results.json, qa/compact-results.json, qa/OTTO_handoff_latest_QA.jpg, and complete artifact ZIPs. The latest phone report was reopened for this spec: WebGL active; front recess .43, reverse .55, fillets .095/.125, 18 samples, reversePaint none; sticky release true. Five completed stills reported contrast 230 engraving, 219 profile, 197 reverse, 220 family, 24 closed box. These numeric ranges do not mean the images were realistic. Covered/open package fail with Missing approved artwork 2Bam; canvas replacement causes QA timeout. Source SVG exists in verified master archive. The exact candidate commit includes later chart-only changes, so rerun at pinned HEAD.

OPEN visual defects: reverse logo can disappear in reflection or read dark/flat; clear acrylic edges can appear opaque/white; bronze can look like a thick metallic layer with strong stripes; glossy artwork can wash out; prior stacks appeared unsupported and hard-shadowed. Current macro and package candidate has not met the two-loop release gate. Packaging uses low-detail instanced shells and albedo maps, not full recessed cap geometry; ensure UVs, material groups, coating alignment, instancing and contact before claiming quality. Pouch, film and collectible engraving are placeholders needing refinement. Current renderer has no complete physics, DOF or optical ray tracing; do not promise that library names or higher numerical parameters resolve those issues. Do not confuse the blind reverse mark with the separate bronze collectible coil token.

11.1 Mandatory quality gate for every future code change

Read unslop-anything v3.4.1 skill (skills/unslop-anything-main.zip from original handoff), its SKILL.md, reference/web.md, reference/profiles.md and repo .unslop-anything/chart.md. CI pin d215579afbd14c100fc141a4fc18e7abf2278164. Apply its contextual design rules, not automatic destructive rewrites. Latest scan in handoff found one minor colored-glow finding; review in context. No deployment without explicit approval.

Loop 1: run actual browser code at candidate SHA, collect screenshots at p=0,.5,1 plus reverse p=.8,.85,.9,.95,.975; sample across expansion, assembly, hero-to-orbit join, repeat/release; inspect all visible tiles and macro shots. Inspect physical geometry and all material boundaries, real highlights, cavity occlusion, mark orientation, intersections, texture fidelity, support and text clearances. Record defects and repair.

Loop 2: build corrected candidate, rerun same screenshot and interaction sequence, inspect fresh evidence against baseline and original artwork/material references. Correct remaining problems and repeat when necessary. Do not count two identical uninspected automated runs as two loops. Tests must include phone and compact profiles, desktop 1440×900 or equivalent, touch, reverse scroll, slider, tile switching, reset, flip, resize, reduced motion, asset error and context-loss fallback. Native iOS Safari must be tested separately when possible and clearly distinguished from emulation. No ‘ready’ preview before both corrective loops complete. Do not force the owner to find defects that are apparent in screenshots.

11.2 Specific pass criteria

• Shape: exact W/H/T/R/B and equal layers; smooth exterior, internal seams flush, no duplicate cap, no bulging or gaps when assembled; correct axial separation and return.
• Artwork: master SVGs only, 60-file registry integrity, original colors/path forms, correct physical height/inset/aspect ratio; R1.5 dragon border; no stale or competitor art; true blank vs Soap kept separate.
• Materials: ivory and navy clearly distinct opaque acrylic; warm clear cap transparent at edge and across reverse; bronze beneath clear cap only; polished but not clipped; original monogram centered and unpigmented.
• Engraving: negative displacement on both sides, smooth shoulders, visible direction-changing cavity shadow plus glints on glossy paint; reverse visible at several angles, no raised silhouette, uniform printed outline or jagged pixels.
• Lighting: front upper-right dramatic highlight and warm rim; not matte or uniformly lit; collection wash upper-right to lower-left, overlapping tiles cast credible shadows; deep navy scene and no distracting hero objects.
• Motion: one continuous Joker identity, smooth handoff into shared ring, front-facing tangent alignment, no physical overlap, no waiting or popping, recurring tiles during native release, mobile header and body text readable.
• Macros: physically supported stack, accurate film/material thickness, shadow softness, balanced exposure, no impossible light/physics. Actual browser screenshots only for acceptance. Verify measured geometry and human visual review separately.

12. Next work and minimal local agent instructions

1. Read this document and prior .handoff/HANDOFF.md; compare the pinned baseline and candidate. Use setup script from prior export. Do not deploy.
2. Fix the full original artwork registry and associated QA error reporting before attempting new packaging visuals. Validate all 60 names, checksum and placement. Keep correct V4 live tile surfaces.
3. Repair macro/transmission/cavity realism using actual renders, not concept images. Review shader assumptions and instance transforms; preserve design rather than exaggerate blindly. Improve lighting only after assessing actual material response. Do not change locked product geometry or artwork to hide visual defects.
4. Execute both review loops; record exact source SHA, browser/OS, screenshots and unresolved defects. Present only a verified candidate to owner for art direction. Obtain approval before changes to renderer architecture, manufacturing spec or deployment.

Local startup: bash setup.sh "$HOME/otto-development" from earlier package, then cd "$HOME/otto-development/website"; python3 -m http.server 8000 --bind 127.0.0.1 serves http://127.0.0.1:8000/vignette-v4/. bash .handoff/run-qa.sh uses current regression. No API key needed for site. Existing Claude authentication optional; previous handoff explains environment configuration. Preserve baseline worktree. Use original supplied files and no secrets in Git. Source and software installation still require appropriate repository access and network or vendored dependencies.

Prompt for Claude

> Read `.handoff/OTTO_Tile_Rendering_Specification.md`, `.handoff/HANDOFF.md`, `CLAUDE.md` and the standing Unslop chart. Treat LOCKED specs as constraints, CODE values as reproducible baseline and OPEN items as work remaining. Do not replace the existing renderer, artwork or hero. First reproduce and repair the missing approved SVG registry error, then review actual browser renders against the baseline. Correct physical/material defects in two complete visual loops before showing a preview. Keep dimensional manufacturing decisions distinct from renderer tuning. Report verified facts and uncertainties. No GitHub deployment, unrelated refactor or fabricated image preview.

Source notes

This handoff was compiled from the owner’s visible conversation decisions, reopened earlier handoff and asset ZIPs, direct inspection of the pinned candidate’s vignette-v4/index.html and product-details.js, and the saved browser QA report. Exact physical manufacturing coating thickness, resin formulation, pigment fill thickness, supplier tolerances and production-approved engraving depth remain unknown. Historical concept images are references only. No repository or renderer edits were made during this documentation export; no new browser test was run for this document. The previous candidate status remains unfinished.
