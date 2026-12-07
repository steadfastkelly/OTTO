# OTTO Mahjong / Vignette
## Technical handoff and continuation brief
**Checkpoint:** December 6, 2026 | **Status:** V4 interaction baseline retained; photographic realism and packaging candidate not approved.

### 1. Read this first
The project is a mobile-first, interactive product landing page for Vignette, the first OTTO Mahjong collection. It is intended to feel like a mid-century design object photographed in an architectural evening studio, not a conventional ecommerce theme or a tile configurator. The significant achievement is the continuity of the scroll-driven 3D experience: one physical tile opens into three equal layers, reassembles and turns, then becomes the first tile in an ordered circular procession. The procession continues as the sticky section releases into normal page scroll. Preserve that experience. Do not restart the website or substitute a generated image, CSS imitation or independent carousel for the functioning WebGL scene.

The owner's approved SVG artwork, actual marks, millimetre dimensions and animation proportions are the source of truth. All rendering changes should be made against a pinned working checkpoint. The current renderer is good enough to demonstrate the motion and construction, but is not yet an acceptable photographic reference for production imagery.

### 2. Repository, revisions and recovery

| Item | Exact reference |
|---|---|
| Repository | https://github.com/ottomahjong/website |
| Working V4 branch | `claude/otto-tile-studio-aEiRd` |
| V4 handoff commit | `bec0775c8d545648c645f5ca2af233700f9bf29c` |
| V4 runtime build marker | `material-15-product-story` |
| Last verified V4 functional QA | [Run 47659616007](https://github.com/ottomahjong/website/actions/runs/47659616007), success, commit `c9ca25a08f8c181d2de80251e4312da2b7f52d28` |
| Existing browser preview | https://ottomahjong.github.io/website/vignette-v4/ |
| Separate later work | `otto/packaging-editorial-candidate` |
| Packaging candidate checkpoint | `6dc2dccd6a2750f160671777d08a3a7f7051524b` |
| Candidate runtime marker | `material-17-accessory-tray` |
| Latest candidate QA | [Run 47690914773](https://github.com/ottomahjong/website/actions/runs/47690914773), failure |

The handoff commit is a documentation change that formalizes the two-loop visual QA gate. The V4 test run passed on its earlier code checkpoint. Do not interpret that as photographic approval. The packaging candidate is 13 commits ahead of the handoff commit, zero behind, and modifies only four paths: `vignette-v4/index.html`, `vignette-v4/product-details.js`, `vignette-v4/packaging.js` (new), and `.github/workflows/packaging-candidate-qa.yml` (new). Do not promote it to the user-facing preview until it is fixed and visually reviewed. Source comparisons confirm the candidate retains the same tile geometry, cavity shader, lighting function, orbit function and scroll synchronization; its main frame function adds an offscreen early-return. The actual current GitHub Pages deployment commit was not independently confirmed in this handoff.

**Get the exact source, not a reimplementation from this document:**

```bash
git clone https://github.com/ottomahjong/website.git
cd website
git checkout --detach bec0775c8d545648c645f5ca2af233700f9bf29c
# Optional: create a NEW development branch here, not on the published branch.
# git switch -c otto/next-rendering-candidate
python3 -m http.server 8000
# Open http://localhost:8000/vignette-v4/
```

The HTML uses CDN import maps and ES modules; serve it over HTTP rather than opening file://. It is not a React app and has no mandatory build step. A network connection is needed for CDN libraries/fonts in normal operation. For the later candidate, check out `6dc2dccd6a2750f160671777d08a3a7f7051524b` separately. Keep all paths relative to the repository root because V4 imports assets from the adjacent `vignette/` directory.

Source snapshots: [V4 tree](https://github.com/ottomahjong/website/tree/bec0775c8d545648c645f5ca2af233700f9bf29c) | [Packaging tree](https://github.com/ottomahjong/website/tree/6dc2dccd6a2750f160671777d08a3a7f7051524b) | [Compare](https://github.com/ottomahjong/website/compare/bec0775c8d545648c645f5ca2af233700f9bf29c...6dc2dccd6a2750f160671777d08a3a7f7051524b).

### 3. File map and responsibilities

| File | Responsibility | V4 blob SHA |
|---|---|---|
| [`vignette-v4/index.html`](https://github.com/ottomahjong/website/blob/bec0775c8d545648c645f5ca2af233700f9bf29c/vignette-v4/index.html) | CSS, stage, UI, GSAP synchronization, WebGL scene, procedural environment, tile geometry, artwork, shader, motion, orbit and diagnostics | `ad68ca01a02bc8c64c604fa3f8b0a8a707bfe362` |
| [`vignette/assets.js`](https://github.com/ottomahjong/website/blob/bec0775c8d545648c645f5ca2af233700f9bf29c/vignette/assets.js) | Base compressed artwork and logo/mark payload | `6a3dbc9b9d0b5511239320d13f538012c83594f4` |
| [`vignette-v4/set-assets.js`](https://github.com/ottomahjong/website/blob/bec0775c8d545648c645f5ca2af233700f9bf29c/vignette-v4/set-assets.js) | Lazy-loaded compressed artwork for The Set | `dbdf878cb5a2001828c0a702811975273de12528` |
| [`vignette-v4/product-details.js`](https://github.com/ottomahjong/website/blob/bec0775c8d545648c645f5ca2af233700f9bf29c/vignette-v4/product-details.js) | Lazy gallery rendering, alternate cameras and studio scenes using same meshes | `50508be8084cd1e2c6624b1d54a94586af083a68` |
| [`.github/workflows/vignette-set-qa.yml`](https://github.com/ottomahjong/website/blob/bec0775c8d545648c645f5ca2af233700f9bf29c/.github/workflows/vignette-set-qa.yml) | Chromium mobile regression tests, Unslop scan, PNG and JSON artifacts | `68b04faf84ee34c53801997cbd440a71833bb160` |
| [`.unslop-anything/chart.md`](https://github.com/ottomahjong/website/blob/bec0775c8d545648c645f5ca2af233700f9bf29c/.unslop-anything/chart.md) | Standing project requirements and mandatory two-loop gate | `cc07a32dc4295e468e84c12e6d9b9b04ae1371ad` |

Candidate additions: [`packaging.js`](https://github.com/ottomahjong/website/blob/6dc2dccd6a2750f160671777d08a3a7f7051524b/vignette-v4/packaging.js), [`product-details.js`](https://github.com/ottomahjong/website/blob/6dc2dccd6a2750f160671777d08a3a7f7051524b/vignette-v4/product-details.js), [`index.html`](https://github.com/ottomahjong/website/blob/6dc2dccd6a2750f160671777d08a3a7f7051524b/vignette-v4/index.html), [`packaging-candidate-qa.yml`](https://github.com/ottomahjong/website/blob/6dc2dccd6a2750f160671777d08a3a7f7051524b/.github/workflows/packaging-candidate-qa.yml).

**Runtime:** Three.js 0.160.1, GSAP 3.12.5, ScrollTrigger 3.12.5, plain HTML/CSS/JS. QA uses Node 22, Playwright 1.57.0, Chromium/SwiftShader on Ubuntu 24.04. No Rapier or other physics engine is used. Movement is deliberately kinematic: analytic transforms driven by scroll position. Do not introduce gravity, simulation or React Three Fiber merely to fix visual defects. The repository is authoritative; earlier experiments with other engines are not part of the verified V4 implementation.

### 4. Product specification: protected dimensions

One world unit is one millimetre in the geometry. Camera scale and group transforms are presentation-only. Do not change the geometry to make the tile look bigger on a screen.

| Dimension | mm | inches |
|---|---:|---:|
| Width | 22.225 | 0.875 |
| Height | 31.75 | 1.250 |
| Total thickness | 14.000 | 0.55118 |
| Plan corner radius | 2.000 | 0.07874 |
| Exterior bevel | 2.000 | 0.07874 |
| Each of 3 equal layers | 4.6666667 | 0.18373 |
| Red, green, soap SVG border corner target | 1.500 | 0.05906 |
| Rendered artwork bounding height | 24.119 | 0.94957 |
| Nominal top/bottom artwork inset | 3.8155 | 0.15022 |

Face ratio W:H = 0.7:1 (7:10); height/width = 1.42857. Original width 20.32 mm was intentionally superseded by 22.225 mm (0.875 in) to accommodate the artwork. The earlier 16 mm thickness was superseded by 14 mm. Earlier 2.30 mm exterior bevel was superseded by 2 mm. Never reintroduce those old values.

**Layer stack, front to rear:** ivory acrylic, midnight navy acrylic, warm clear acrylic. The bronze is a thin reflective underlay at the internal base of the transparent acrylic, not a fourth slab and not an opaque copper-colored back. The OTTO monogram is blind debossed into the exterior clear face, without pigment. Bronze infill was discussed as a possible visual fallback, not adopted. Face art is engraved into ivory and filled with glossy original-colored paint, below the face plane. No raised logo, no raised artwork, no independent pillow-like layers. The engraving parameters below are rendering parameters, not owner-approved manufacturing depths.

```js
const W=22.225,H=31.75,T=14,R=2,B=2,L=T/3;
const geos=[geo(L/2,T/2),geo(-L/2,L/2),geo(-T/2,-L/2)];
```

Assembled z bounds: ivory +2.3333 to +7; navy -2.3333 to +2.3333; clear -7 to -2.3333. The bronze coating is at `-L/2-.012` (approximately -2.3453 mm). Keep this distinction between an optical underlay and a solid layer.

### 5. Geometry: how the pillow problem was solved

Early prototypes beveled or rounded each layer independently, creating bulging edges, multiple rounded shoulders and the appearance of three separate pillows. V4 instead derives every layer from the same total-body rounded perimeter. The side cross-section is constant through the internal seams. The rounding at the front and rear occurs only near the exterior end faces.

Core source formula (`perimeter(z)`):

```js
const t=Math.max(0,Math.abs(z)-(T/2-B));
const inset=B-Math.sqrt(Math.max(0,B*B-t*t));
const a=W/2-inset,b=H/2-inset,r=Math.max(.015,R-inset);
```

The perimeter returns 48 vertices: four corners, 12 samples each. `geo(lo,hi)` creates 29 cross-section rings per layer (28 intervals), indexed side quads and caps, with explicit normals and material groups for side and the two caps. Outer cap faces are omitted via `omitCap()` and replaced by height-field geometry. Interior seam caps remain in the shared shell design. This is what makes the assembled exterior a continuous profile. `tile()` builds `root -> spin -> [ivoryGroup, navyGroup, clearGroup]`. Each group contains its shell; the ivory also contains its recessed cap, and the clear layer contains the underlay and recessed reverse cap. Explode the groups by translating them, not by altering the geometry, and return them to zero positions for the assembled form. `root.scale` is presentation scale only.

`recessedCap(mask,w,h,sign,depth,step,channel,offset,range)` samples the height field bilinearly. It builds a grid in the flat region with an outer perimeter ring, reverses triangle winding on the back, and computes vertex normals. Displacement uses `z-sign*d` where `z=sign*T/2`. This is a real inward surface rather than an overlay. The grid boundary stays flush to the exterior plane. Its flat region is `W/2-B-.065` by `H/2-B-.065` in half-extents. Do not assume the entire nominal face is flat, and check artwork width against this region before changing art size.

### 6. Artwork placement and assets

Use ONLY the owner's approved updated artwork. Never use earlier AI concepts, Mahjong Atelier artwork, legacy Chinese characters, or the illustrative joker from generated hero mockups. The project asset modules explicitly identify `OTTO_Tiles_R1.5.zip` as their artwork source. The base module comment says five SVGs and a logo/mark traced from supplied PNGs; the actual paths of individually approved revised dragon SVGs were not independently verified here. Verify against the authoritative approved vector set if repacking. The user's requested 1.5 mm border corner edit applies only to RedDragon, GreenDragon and SoapDragon outer borders; preserve typography, colors and placement.

`face(name,detail=1024)` renders the supplied SVG to an intermediate canvas (height 1200 for hero, 800 for collection), respecting its viewBox ratio. It measures non-white visible content using alpha >15 and RGB below 245, crops to the visible bounding box, and draws centered with a common **24.119 mm height**. Width is calculated from each artwork's original cropped aspect ratio. Do not normalize artwork widths, stretch it, change the type, or give every symbol different height. The dragons are the reference for artwork height. The approved common-height approach superseded the old large-padding/tall-skinny tile layout. Code excerpt:

```js
const ah=24.119/H*c.height;
const aw=ah*(maxX-minX+1)/(maxY-minY+1);
ctx.drawImage(src,minX,minY,maxX-minX+1,maxY-minY+1,
  (c.width-aw)/2,(c.height-ah)/2,aw,ah);
```

Canvas width 1024 hero / 512 orbit, height `Math.round(width*H/W)`. Base color `#f0e4cf`. A second alpha canvas drives engraving coverage; do not threshold solely by dark paint color. `faceCache` caches by artwork name and resolution. Rear monogram raster is 1280 px wide and mirrored in canvas X so it reads correctly from the reverse; mark spans 64% of tile width. Asset module exports `packed` and `setPacked` are base64-encoded gzip JSON. Decode using `DecompressionStream('gzip')`; verify Set payload SHA-256 before assigning to `art` (expected `0787f3505c27aee229edbb4083e314a27948de7794e221b7f7400617b901745f`). Update the expected hash in the same change if an approved repack is needed. Set art loads lazily at `p>.35 || q>0`. Do not accidentally omit assets needed by packaging (see section 13).

### 7. Recess geometry and material shading

The face originally read like printed flat artwork. Several revisions increased the physical recess and corrected material maps that suppressed paint reflection. A later pass replaced abrupt stepped cuts with a distance-field cutter profile on both faces. The final important improvement was local light occlusion within the recess, which the owner recognized as the desired effect. Preserve the visible directional cavity shadows.

| Parameter | Current V4 value |
|---|---:|
| Front recess max target | 0.43 mm (was 0.32) |
| Reverse recess max target | 0.55 mm (was 0.44) |
| Front fillet | 0.095 mm |
| Reverse fillet | 0.125 mm |
| Front hero grid step | 0.045 mm |
| Front collection grid step | 0.085 mm |
| Reverse grid step | 0.045 mm |
| Cavity shader samples | 18 |
| Ivory face roughness map | 68/255 ≈ 0.267 |
| Paint roughness map | 29/255 ≈ 0.114 |
| Reverse roughness range | 0.075 to 0.180 |

`cutProfile()` computes distance to a mask edge with two chamfer-distance passes. The R texture channel stores normalized inward depth; G stores proximity to the groove wall. Profile smooths the shoulder with `t*t*(3-2*t)`, using distance in mm. Narrow strokes may not reach the full specified depth. `cavityMaterial()` injects GLSL via `onBeforeCompile` and uses `customProgramCacheKey = 'otto-cavity-visibility-v2-set-wash'`. It transforms the world light direction into tile-local axes, applies the front/reverse sign, then marches up to 18 samples from the cavity toward the light. The occlusion comparison is against the actual height field. In the shader the light visibility approximation attenuates outgoing radiance by `(1.0-0.62*cutVis.x)*(1.0-0.32*cutVis.y)`. This includes transmitted radiance for the clear cap. It is **not full physically accurate ray tracing**, and can over-darken or make reflection look artificial; diagnose before tuning.

Glossy paint maps are separate from ivory. Base physical materials: ivory `#f0e4cf`, roughness .24, clearcoat .28, coat roughness .20, specular .55, environment .68, IOR 1.49; navy `#171839`, roughness .21, coat .32, coat roughness .17, specular .48, environment .72, IOR 1.49. Front cap clones ivory and sets white material color to avoid tinting the SVG, roughnessMap, clearcoat .78, coat roughness .095, specularIntensity 1, envMapIntensity .85. Paint roughness interpolates `68-39*m`; coat map is `.38+.62*m`, spec intensity map `.58+.42*m` where m is coverage.

Clear acrylic physical material: color white, roughness .065, transmission 1, IOR 1.49, thickness L, attenuation color `#f7c99c`, attenuation distance 35, clearcoat .12, clearcoat roughness .095, envMapIntensity .87, FrontSide. Reverse cap uses the same glass, achromatic mask, roughness and clearcoat roughness maps, clearcoat .22. Underlay is `MeshStandardMaterial` `#ac7352`, metalness 1, roughness .32 with procedural roughness microtexture, envMapIntensity .68, DoubleSide. No separate solid bronze thickness. Geometry normals, winding, seam interfaces, glass transmission ordering and multiple internal surfaces need optical review if clear acrylic appears opaque.

### 8. Lighting and photographic direction

Reference: [Fragment](https://www.fragment.im/) for overlapping orbital procession, directional reflection and clean depth; [Nordika](https://mahjongatelier.com/products/nordika) for product presentation sequence only. User's actual target is OTTO artwork and material construction, not either competitor's design. Navy textile and mid-century interior references set the mood: evening, dark, restrained, warm bronze glints and physically believable shadow falloff. The hero no longer contains background/decorative floating tiles; additional tiles belong in The Set. Do not reintroduce them on mobile.

Renderer settings: WebGL antialias, alpha, high-performance preference; DPR cap 1.75; ACES filmic tone mapping, exposure .86, sRGB output. Camera z=75, near .1, far 350. Procedural textile background is a 1024×640 canvas of soft folds, weave and warm gradient, not a scanned cloth or physically simulated fabric. PMREM environment generated from 512×256 float equirectangular light panels. Base ambient `#9aaac4` .055. PCFSoftShadowMap; the primary shadow camera covers ±56 mm, resolution 1024, near 1/far 180, bias -.0002, normalBias .035, radius 2.

`lightHero()` blends two modes using `collection=smooth(0,.20,q)`, `reverse=smooth(.79,.98,p)`, `front=(1-collection)*(1-reverse)`.

| Light | Source values / purpose |
|---|---|
| Main key | `#fff0d7`; intensity `1.35+1.42*front` (peak 2.77). Position `[-40+66*front+5*(1-collection)*(1-front),21+24*(1-collection)-5*front,24+21*(1-collection)-12*front]`. Upper-right/front at p=0. |
| Fill | `#b2c6f5`; `.22-.10*front` to preserve shadow contrast. |
| Warm rim | `#ffb779` toward `#ffad64`; `.85+1.80*front` (peak 2.65); position `[24+13*front,-20+28*front,-40-5*front]`. |
| Back directional | `#f9d3b0`, intensity .3, `[-28,35,-40]`. |
| Local hero spotlight | `#fff5e6`, angle .36, penumbra .85, decay 2, intensity `2200*front`; position relative to hero `[19,23,29]`, target `[4.5,6.5,3]`. 2048 shadow map, near 12/far 105, bias -.000025, normalBias .003. Casts when front>.02. |
| Collection wash | `#fff0d8`, `[48,34,43]`, intensity `2.25*collection`. Shadow camera ±60, resolution 1024, bias -.00018, normalBias .018, radius 2. Collection only. |

The collection wash is explicitly feathered in the face shader. It identifies the directional light by its direction in view space and attenuates only that light using face UV diagonal `dot(vCutUV, vec2(.56,.44))` and `mix(.14,1.,smoothstep(.12,.79,diagonal))`. Intended effect: bright upper-right/top two-thirds, cascading toward the lower-left; existing cast shadows, cavity contrast and warm rim remain. Owner requested brighter light, not subtle or a globally washed-out scene. Cavity light direction blends the key and wash by `.68*collection`; local spotlight mix `.60*front`. Do not replace the localized illumination with increased global exposure. The shading hook is coupled to the installed Three.js shader chunk and needs a browser shader compile test on upgrades.

### 9. Hero scroll choreography and sizing

`#story` has height `610svh` (reduced motion `390svh`); `#stage` is sticky top 0, height `100svh`, overflow hidden. A single scene remains alive across the hero and collection, rather than swapping canvas instances. `sync()` is called by GSAP ScrollTrigger (`top top` to `bottom bottom`) and a passive native scroll listener. It uses actual section displacement, not an animation duration in seconds. `p` is hero progress 0..1; `q` is The Set progress and extends past 1 during native sticky release. Exact logic:

```js
function heroSpan(){return Math.max(1,stage.offsetHeight*(reduced?1.4:2.8))}
function setSpan(){return Math.max(1,story.offsetHeight-stage.offsetHeight-heroSpan())}
function sync(){
  const d=Math.max(0,-story.getBoundingClientRect().top);
  q=Math.max(0,Math.min(1+stage.offsetHeight/setSpan(),(d-heroSpan())/setSpan()));
  setP(d/heroSpan()); // clamps p and updates copy / dirty flag
}
```

Normal layout: total section ~6.1 viewport heights; hero pinned travel 2.8 heights, set pinned travel 2.3 heights, remaining 1 viewport for the native release. Hero copy changes at `.28` and `.78` (these are copy thresholds, not necessarily geometry phase boundaries):

| Hero phase | Motion / copy |
|---|---|
| 01 / FORM | Vignette. / The art of gathering. Single assembled Joker, drag-to-rotate. |
| 02 / MATERIAL | Three layers. / One continuous form. Layer expansion ramps .24–.47, remains open until .59, closes .59–.82. Material labels track world positions. |
| 03 / REVERSE | Together. / Designed as one. Reverse rotation ramps .76–1, reveals OTTO monogram, ready to join ring. |

Exact frame transforms (retain these ratios when changing art direction):

```js
const exp=smooth(.24,.47,p)*(1-smooth(.59,.82,p));
const hh=2*Math.tan(THREE.MathUtils.degToRad(cam.fov/2))*75;
const ww=hh*cam.aspect;
const top=copyBounds.bottom-stageBounds.top+15;
const bottom=footerBounds.top-stageBounds.top-(18+58*smooth(.05,.65,exp));
const room=Math.max(65,bottom-top),cy=(top+bottom)/2;
// mobile: true at stage width <=700 in frame(); resize FOV uses <700
hero.root.position.set(mobile?0:.055*ww,
  mobile?(0.5-cy/stage.clientHeight)*hh:.055*hh+Math.sin(t)*.35,0);
const size=mobile?Math.min(.77,room*hh/stage.clientHeight/(43+exp*19),
  ww/(40+exp*17)):1.06;
hero.root.scale.setScalar(size*(1-.10*exp));
hero.spin.rotation.set(-.28+pitch-.36*exp,
  -.36+yaw+Math.PI*smooth(.76,1,p)-.18*exp,-.26-.12*exp);
hero.layers.forEach((l,i)=>l.position.z=(1-i)*exp*11.8);
```

Here `copyBounds`, `footerBounds` and `stageBounds` are explanatory names for the DOM measurements in the source. `smooth` is clamped cubic smoothstep, not linear. Mobile camera FOV 48°, desktop 37° (`resize()`), camera aspect follows stage. Desktop allows a slight slow vertical float (`t=now*.0003`); reduced motion sets t=0. The 11.8 mm maximum offsets are in the layer groups' local z, not world z. At full explosion the outer layers are ±11.8 mm from rest; reassembly sets all to zero. The `size` formula fits the available space between copy and controls, including extra room for labels during expansion; this solved mobile clipping rather than hardcoding a single scale. `labels(exp)` appears above exp .35, projects 3D endpoints to SVG overlay coordinates, mobile labels in three columns above footer and desktop right-side labels. They vanish in The Set.

Interaction: hero progress slider 0–1000 seeks actual scroll; reset clears yaw/pitch and seeks zero; flip adds π to yaw. Drag yaw coefficient .009 radians per CSS pixel, desktop also pitch; touch ignores primarily vertical motion, `touch-action:pan-y` allows native scroll. Mobile footer collapses reset/flip/tile choice behind “Tile controls,” preserving slider. The Set copy fades in over q .07–.18, hero copy/footer fade out over q 0–.10 and footer becomes inert above q .04. Never add a pause or a separate user-controlled timeline that competes with scrolling. Render loop throttles to 45 fps and only draws dirty frames on mobile/reduced motion; candidate adds stop-drawing when stage bottom <=0.

### 10. The Set: exact orbital math and handoff

This is a central ring in an oblique plane, not randomly rotating tiles. One chosen tile from each family is picked once per load and remains stable when scrolling forward/back. `fan[0]` is the actual hero object, not a duplicate. The remaining families in order: Flower (Flower1/Flower2), Wind (North/East/SouthWind), Crak (1/5), Bam (1/5), Dot (1/5), Dragon (Red/Green), Soap (SoapDragon). Joker starts the procession. If the visitor chooses another hero family, `updateCollectionChoice()` swaps the duplicate family for Joker and updates the recycled clones. No blank in place of Soap. Tiles are intact; their layers must all be zero-offset during the procession.

Use the source function `placeSet(q,ww,hh,mobile)` as the protected baseline. The exact timing and spatial constants follow:

```js
const join=smooth(0,.14,q),arrival=smooth(0,.115,q);
const u=Math.max(0,q-.035),ramp=.105;
const travel=u<ramp?u*u/(2*ramp):u-ramp/2;
const phase=.25+(6.35-.25)/(.965-ramp/2)*travel;
const radius=ww*(mobile?2.20:1.40),interval=mobile?.145:.143;
const baseScale=mobile?Math.min(.62,ww*.335/28,hh*.30/39):
                       Math.min(.83,ww*.195/28,hh*.36/39);
const slope=stage.clientHeight/stage.clientWidth<1.95?.18:.26;
const D=mobile?new THREE.Vector3(.87,-slope,-.41).normalize():railD;
const E=mobile?new THREE.Vector3(slope,.87,0).normalize():railE;
const center=new THREE.Vector3(0,hh*(mobile?.10:.15),4).addScaledVector(E,-radius);
// desktop railD=normalize(.81,-.42,-.41), railE=normalize(.42,.81,0)
const stream=fan.concat(repeatFan),slotCount=stream.length; // 16 after ready
// for each i:
const slot=i+Math.max(0,Math.ceil((phase-9-i)/slotCount))*slotCount;
const theta=(slot-phase+(i===0?0:3.0*(1-arrival)))*interval;
const target=center.clone().addScaledVector(D,radius*Math.sin(theta))
                           .addScaledVector(E,radius*Math.cos(theta));
const targetQ=new THREE.Quaternion().setFromEuler(new THREE.Euler(
  -.34+.13*theta,-.48+.28*theta,.15+.18*theta));
```

D and E are orthogonal after normalization. The position is constrained to one ring, radius proportional to visible world width. Each tile has the same base orientation with a small angular change tied to its location on the arc, so the artwork faces the viewer instead of each tile spinning independently. The front tiles cast shadows on the following tiles; screen-space overlap is intentional, physical mesh penetration is not. Lead position and scale lerp to the target and orientation slerps to targetQ by join; all followers take their target transform. In the handoff, followers arrive by q=.115, before lead completes q=.14, and phase has already begun moving. This removed the awkward Joker pause. Phase accelerates then continues at constant speed. Do not animate yaw independently for the followers.

**Mobile final adjustment:** earlier center `hh*.15` was too high and tiles ran across/under the logo. Current center uses `hh*.10`, with shallower rail slopes .18 on shorter aspect ratios and .26 on tall phones. Mobile copy is now top 71% (`#set-copy`), desktop 65%. Preserve logo safe zone; the renderer projects all eight outer bounding-box corners to screen space, culls only off the visible arc (abs(theta)<1.35 plus screen bounds), and reports tile bounds. Test requires every visible tile top ≥ logo bottom+8 px for q≥.145. No text overlap, even if the tiles look attractive in isolation. Desktop layout must still be explicitly checked.

**Continuous exit:** the initial 8 tile objects plus 8 cloned/reused objects form a pool of 16. Slot recycling occurs outside the visible arc. Soap reaches the visible region around q=.98–1. The ring does NOT drain to an empty frame; repeating tiles continue as q>1. Native sticky release begins at q=1 and the entire section moves upward with tiles still visible. This preserves continuity into the next section. Do not replace this with a finite animation that waits for the last tile to disappear. There is no independent perpetual timer driving the orbit; progression is scroll-driven, with a bounded pool. Reverse scroll must restore the same family selection, geometry and previous timeline states.

Diagnostics: `data-set-bounds`, `data-logo-bottom`, `data-set-gap`, `data-set-overlap`, `data-set-clearance`, `data-set-orbit`, `data-set-facing`, `data-set-intact`, `data-set-families`, `data-lead-identity`, `data-lead-scale`, `data-arrival`, `data-join`, `data-orbit-phase`, `data-loop-visible`, `data-pool-count`, `data-soap-visible`, `data-release`, `data-rendered-progress`, `data-lighting`. Separation is approximated by projection along the first tile's normal; it is not a full collision engine or all-axis separation test. Keep that distinction when validating physics.

### 11. Brand system and responsive composition

The provided shared `style.css` is OTTO Mahjong v7 (March 2026), not the entirety of the inline V4 stylesheet. It defines Jost (Futura-style geometric sans) and Cormorant Garamond, and is the source for brand tokens and future normal-flow sections. V4 uses Cormorant Garamond for its cinematic display headings and italic subtitles as an intentional art-direction override of the shared stylesheet's default Jost headings. Do not replace the approved hero typography with the global default indiscriminately.

| Brand token | Value / usage |
|---|---|
| `--night` / indigo-900 | `#1A2137` |
| `--ink` | `#1A1A1C` |
| `--bone` | `#E7E7E7` |
| `--warm-white` | `#E8EEF2` (shared CSS; V4 uses warmer editorial ivory `#f5eddf`) |
| `--walnut` | `#AF6B4F` (copper accent; not a literal wood material) |
| `--walnut-on-light` | `#694131` |
| `--walnut-on-dark` | `#D5A896` |
| `--forest` | `#163224` (CTA direction) |
| `--font-futura` | Jost, Futura PT, Century Gothic, Trebuchet MS, sans-serif |
| `--font-serif` | Cormorant Garamond, Georgia, serif |
| `--max-width` | 1400px shared CSS (V4 product story 1440px) |
| `--gutter` | clamp(1.5rem,4vw,3rem) shared CSS; V4 gallery uses 6% |
| `--section-v` | clamp(5rem,10vw,9rem) |

The main stage uses dark navy, an actual owner-derived mark/wordmark in copper, restrained chapter labels, and a dark control strip. The header is absolute within the sticky stage, pointer-events none; 146×50 px logo, desktop 28px/5% padding, mobile 18px/6%. Do not let the tiles cover it. Mobile hero text top `clamp(78px,12%,116px)`, heading `clamp(34px,11.4vw,54px)` nowrap, sub `clamp(21px,6vw,26px)`. Footer mobile full-width, safe-area inset bottom, 6% horizontal inset, dark gradient to protect controls. Controls 3-column grid, 42px minimum heights; below 365px reduce label sizes. Avoid overlap with browser UI and account for iOS viewport changes. The baseline uses `svh`; retain it unless measured testing justifies another approach. CSS has several accumulated overrides; consolidate only after visual regression tests are in place. The 700px FOV/mobile boundary mismatch should be checked at 699/700/701px before changing it.

The shared stylesheet declares WCAG 2.1 AA intentions and has focus-visible, reduced-motion, responsive grid, navigation, form and FAQ utilities. Actual V4 accessibility conformance has not been audited. Preserve readable contrast, keyboard interaction, semantically ordered headings, reduced-motion options and accessible controls. Do not add a false claim of accessibility certification.

### 12. Editorial detail renderer and current page structure

V4 contains four sections in normal reading order: (1) interactive hero, (2) The Set, (3) The Details, (4) The System. The first two share the sticky stage. The Details (`#end`) and The System (`#system`) are normal-flow sections after the sticky release; do not make every section a pinned experience.

`installProductDetails(ctx)` is dynamically imported once the primary scene has initialized. It receives the existing THREE namespace, renderer, scene, camera, hero, `face`, `prepareSet`, `getFan`, light uniforms and `markDirty`. The goal is to avoid a second WebGL context on phones while preserving identical tile models. It queues captures serially, triggered by `IntersectionObserver` with 240px vertical root margin. It clones the tile hierarchy, restores scale 1 and clears rotations/offsets; when needed it replaces the clone's front material/geometry with the cached approved Joker. Each capture builds a separate studio scene with shared environment, directional lights, surface plane and camera. It saves renderer size/DPR and shader uniforms, sets DPR 1 and the canvas pixel dimensions, renders, copies the image to a 2D canvas, checks contrast, restores renderer state, redraws the hero and disposes owned ground/light resources. Error state replaces the canvas with explanatory text. Shared tile resources must not be disposed by the gallery. The contrast check (max-min luminance >=12) catches empty/flat frames, not realistic image quality.

| Shot / target | V4 baseline camera / setup | Known issue |
|---|---|---|
| `engraving`, 960×600 | Joker rotated z=-.12; camera [13,-9,35], lookAt [-1,1,6.4], FOV 34° | Cramped crop, tiny recess features need photographic review |
| `profile`, 800×600 | Three tiles at [-4,1,-14.1], [0,0,0], [4,-1,14.1], rotations -.04,0,.04; ground z=-21.4; camera [49,-35,53], FOV 42° | Detached-looking contact shadows, unsupported stack |
| `reverse`, 800×600 | Camera [19,-12,-40], lookAt [0,0,-6], FOV 35°; ground z=+7.2 facing reverse | Almost black at some angles, weak depth and acrylic clarity |
| `family`, 800×600 | 4×2 grid, X pitch 23.6, Y pitch 33.1, camera [8,-20,139], FOV 35° | Hard shadows; representative families only, not full set contents |

Studio backgrounds V4: warm surface `#cbb89c`, family `#594334`. Gallery key `#fff1df` intensity 2.4, rim `#ffbf83` 1.8, fill `#c8d7f5` .35, ambient `#c5b7a6` .12; 1024 shadow map. The Details uses ivory `#f5eddf`, “Designed as one.”, full-width first figure plus two-column remaining figures (single column <=700px). The System uses dark walnut `#322b26`, “Distinct by design.” and a representative eight-family image. No package assets or purchase claims are in the V4 baseline.

### 13. Later candidate: presentation, packaging and complete landing page

The separate `otto/packaging-editorial-candidate` branch is useful work-in-progress, not a release. It extends the page with `#presentation` (closed box, accessory tray, open tile wells), `#gathering` (brand story), `#purchase` (specifications and explicit pending listing), `#questions` (native details/summary FAQ) and a footer with five anchor links. These are initial editorial sections, not finished conversion design. It retains V4's orbit, camera scale and tile materials. The frame loop additionally skips rendering when the sticky stage is above the viewport. The candidate changes the gallery to five jittered directional-light captures for macro shots and three for packaging, accumulating into the 2D canvas to approximate larger-source soft shadows. Macro camera adjustments are [17,-11,57] FOV 36 for engraving; [60,-42,67] FOV 40 for profile; [18,-12,47] FOV 35 for reverse after rotating the tile π around Y instead of putting the camera behind the original surface. Profile tile centers at z=-14,0,14 and floor z=-21 eliminate the previous nominal .1 mm spacing. New gallery key intensity 2.5 (reverse 3), fill .42 (reverse .85). These are candidate corrections, not verified realism improvements.

`packaging.js` uses a millimetre fit study, a navy paper-wrap rigid box, charcoal foam, two wells with circular finger pull notches, a hinged lid and a removable accessory tray. The owner has not confirmed all packaging specifications or exact accessory dimensions in the handoff scope. Treat all fit-study values below as candidate assumptions unless confirmed by the owner/manufacturer. Do not send to manufacturing as final CAD.

| Candidate fit property | Value |
|---|---:|
| Outer footprint | 370.55 × 247.85 mm |
| Wall thickness | 3 mm |
| Inner dimensions | 364.55 × 241.85 mm |
| Tile count concept | 160, four bundles of 40 (5×8 each, tiles rotated 90°) |
| Gap and clearance | .35 mm between tiles; .8 mm at each well edge |
| Each foam well | 161.75 × 181.85 mm |
| Divider | 16 mm |
| Margin X / Y | 12.525 / 30.000 mm |
| Finger notch diameter | 25 mm |
| Remaining foam at notch | 17.500 mm |
| Wrapped bundle height | 14.8 mm |
| Foam top above base | 34 mm |
| Removable tray depth | 30 mm |
| Lid clearance / thickness | 2 / 3 mm |
| Total box height | 69 mm |

Fit dimensions are computed from the source formulas; the code guards capacity, remaining foam and stacked pack height. The candidate tile pack allocation contains provisional blanks and mixed honors. It is explicitly **not** a verified product inventory. `InstancedMesh` renders the 160 tiles using the same exterior geometry but lower-resolution face maps, not high-density recess geometry; acceptable for package scale only, not for hero/macro close-ups. The model uses placeholder dice pouch, tile guides, shufflers, coin-like pieces, and a collectible metal tile with provisional coil artwork; these are not final accessory designs. The package lid deboss is a bump map, not the true recessed tile geometry. Keep the approved asset rule for any final packaging logo or graphic.

**Verified blocking defect:** candidate QA run 47690914773 failed. Its phone `results.json` (390×844) shows WebGL active, front/reverse depths .43/.55, fillets .095/.125, 18 cavity samples, sticky release true, and successful image captures for engraving/profile/reverse/family/closed package. It then throws `Missing approved artwork 2Bam` in `paint()` at `packaging.js:69`, called by `makePackaging()` at line 82 and `capture()` at `product-details.js:36`. It repeats for two package shots. The error handler replaces the covered/open canvases with text, causing `locator.scrollIntoViewIfNeeded` to time out on `canvas[data-shot="package-covered"]`. The packaged art available to the hero/orbit is a subset, whereas packaging requires all 1–9 of Bam, Crak, Dot and the relevant honors, flowers and jokers. Do not fix this by substituting fabricated artwork, suppressing the error or increasing test timeouts. Repack the approved complete asset set and validate every required key before any packaging render, ensure the correct assets are loaded even on direct navigation, then rerun both review loops. The test results and captured images are included in the optional handoff ZIP as evidence; this handoff did not independently review them for candidate photographic acceptance.

### 14. What is complete versus unresolved

| Area | Status |
|---|---|
| Exterior dimensions, continuous rounded shell, three equal layers | Implemented, protected baseline |
| Actual inward engraving and glossy paint | Implemented, owner recognized improved visual effect; further photographic refinement needed |
| Blind reverse deboss and warm clear acrylic | Implemented; optical realism still inconsistent |
| Scroll-controlled hero form/material/reverse | Implemented; prior mobile functional tests passed |
| Hero-to-orbit continuity, overlapping shared arc, continuous sticky release | Implemented; prior mobile functional tests passed |
| Mobile logo clearance | Passed at 390×844 and 360×640 in baseline workflow |
| Collection diagonal light | Implemented; retain directional shadow behavior |
| Macro gallery and family layout | Rendered, functional baseline QA passed; visual review failed |
| Packaging / complete editorial page candidate | Implemented in separate branch; latest QA failed due missing asset; not approved |
| Actual iOS Safari / desktop GPU, performance, reduced motion audit | Not verified in latest QA matrix |
| Manufacturing tolerances, product quantity/accessory manifest, packaging specs, pricing, final listing | Need confirmation; no fabricated details |

The prior visual audit (recorded in `.unslop-anything/chart.md`) explicitly failed the macro realism review: almost black reverse, apparent floating stack and hard detached shadows, cramped engraving crop, hard family-photo shadows, overly broad paint highlights and pale/opaque glass edges. Automated functional success is not permission to call these issues fixed. The candidate has attempted camera/contact/light changes, but has not passed the full two-loop gate.

### 15. Required QA workflow (standing instruction from owner)

Apply the user-provided `unslop-anything` to every future code change. Repository chart pins v3.4.1 snapshot `d215579afbd14c100fc141a4fc18e7abf2278164`; read its SKILL.md, reference/web.md and reference/profiles.md. Use its treatment/review principles and the detector. Current workflow checks out that pinned repo into `.qa-unslop` and runs:

```bash
node .qa-unslop/skills/unslop-anything/scripts/detect.js vignette-v4 --platform web --json > qa/unslop.json
```

The workflow permits detector exit 0 or 2; findings need human/agent triage, not silent dismissal. Baseline recorded one minor colored-glow hit in fallback CSS. Do not remove intentional brand decisions blindly.

Playwright workflow runs two Chromium emulated mobile sizes (390×844, 360×640), deviceScaleFactor=1, hasTouch, isMobile. It starts `python3 -m http.server 8000`, intercepts jsDelivr Three/GSAP URLs to locally installed exact dependencies, captures PNGs and results.json. It checks WebGL startup, no console/page errors, label count at exploded state, front/rear recesses, fillet values, light positions and intensities, 8-family order, Soap, all layers intact, physical clearance proxy, overlap, same hero identity, circular path, timely follower arrival, native release with active recycled tiles, stable family selection and reverse scroll, logo margin, gallery canvas contrast. Test samples hero progress 0/500/1000, rear 800/850/900/950/975, q=.025/.065/.10/.12/.145/.17/.20/.32/.42/.52/.62/.72/.82/.90/.955/.98/1 and release 1.025/1.07/1.13. Artifacts named `vignette-v4-phone` and `vignette-v4-compact`. Candidate adds packaging captures and fit checks. Review actual images, not just results JSON.

**Two-loop release gate is mandatory, not optional.**

1. Loop 1: render the actual candidate code in a browser, capture and inspect full-resolution hero front/explosion/reverse, transition, orbit at several offsets, sticky release and all modified macro images. Check physical intersections, supporting planes, cast shadow direction/contact/softness, material transitions, refraction, cavity highlights and shadows, correct art placement, no logo/text occlusion. Log defects and make focused corrections. Run Unslop and functional checks. Do not report these changes as complete yet.
2. Loop 2: rebuild the corrected candidate and capture fresh evidence. Compare to the owner-approved visual references and the pinned motion baseline. Recheck forward and reverse scroll, native mobile gestures, actual page layout on phones and desktop, reduced motion, loading/error states, performance and accessibility as applicable. Run Unslop and Playwright again. If still wrong, repeat. Do not approve from one flattering camera angle or a green workflow. Browser emulation is not native iOS Safari. Record untested devices explicitly.
3. Release only after both loops are completed and visual quality is accepted. Use a candidate branch or local browser. Do not publish unreviewed render changes to the user-facing preview. Provide actual browser screenshots or a deployed candidate URL, not generated concept imagery represented as working code. The owner is the art director, not the QA tester.

**Recommended additions (not yet implemented):** desktop 1440×900 and 1280×720, large 430×932 phone and 375×667, 700px breakpoint sweep, WebKit/Safari test, GPU performance and memory timings, reduced-motion check, touch-drag/vertical scroll coexistence, keyboard focus and screen reader verification, context-loss recovery, per-family artwork snapshot and exact clip/safe-area checks, full separating axis collision test for overlap risk, image metrics plus human/agent visual approval. Deterministically seed representative QA tile selection for reproducibility while preserving random per-visit production selection.

### 16. Prioritized next engineering work

**P0: preserve and reproduce.** Check out the pinned V4 commit and candidate separately; capture baseline reference frames before modifications. Fix packaging missing approved assets before touching the orbit. Do not change `W/H/T/R/B/L`, art height, native release timing, camera scale or ring parameters unless a measured defect warrants it. Avoid renaming all functions or rewriting the entire page. Resolve one visual subsystem at a time.

**P1: real material behavior.** Improve macro photography independent of the interactive renderer. Review clear cap/underlay normals, open/closed mesh interfaces and coplanar internal surfaces, Three.js transmission limitations, material thickness and attenuation. The reverse should read as transparent warm acrylic above bronze, not a solid copper rectangle or white/gray slab. Preserve authentic blind recess, with visible shoulder highlights and groove shadows across rotation. Evaluate UV orientation and light direction; use a proper area-light environment and a softer, grounded shadow solution. Treat the existing cavity attenuation as a real-time approximation; avoid simply increasing depth or globally boosting exposure. Front paint must be glossy inside the cut, not raised or matte, with visible directional edge shadows. Do not remove the owner-approved visual effect. If a higher-quality offline/path-traced render is needed for stationary close-ups, use the same exact geometry, approved SVGs and materials; clearly distinguish it from the interactive renderer. A pre-rendered still can improve quality/performance without changing scroll motion.

**P2: macro composition and performance.** Fix supported placement and ground-plane contact; ensure no interpenetration or floating stack. Use larger-source soft light, realistic falloff and controlled reflections. Candidate multiple-sample gallery is a first attempt, not physically complete area lighting. Avoid excessive dense height-field meshes on mobile; profile faceCache, shared geometries and texture disposal; don't allocate 160 high-resolution engraving meshes for distant package scale. Capture reference images across different angles; inspect at full resolution before approving. Evaluate direct entry below the fold, resize, background tab, memory and rendering restoration.

**P3: packaging and remaining editorial.** Finish the actual product experience using Nordika only as composition reference: full layout, close detail, pieces in use, premium unboxing. Confirm box measurements/finish, well and tray construction, real tile count/assortment, pouch, dice, guides, shufflers, metal pieces and packaging graphics with the owner. Do not convert candidate fit-study assumptions into public product facts. Build presentation, then Gathering/lifestyle, purchase and FAQ/footer. Confirm price and real Amazon listing or other purchase destination before enabling a CTA. No fake waitlist, false claims or dummy checkout.

**P4: final visual polish and verification.** Reuse the original logos and type system, maintain quiet editorial pacing after the cinematic stage, run the two review loops on real code, and hand over a tested preview. The hero and The Set are the most established sections; protect them while improving the rest. Maintain a changelog with exact commit, changed files, what passed, what failed, what is a proposed decision and what is still untested.

### 17. Handoff scope and evidence provenance

This document is a read-only handoff, created from directly inspected GitHub source at the V4 and separate packaging checkpoints, the source workflow and standing QA chart, the user's prior specifications and visual direction, the provided shared stylesheet, and the latest candidate phone QA artifact. It records the existing code, not a newly implemented version. No code was edited, no branch was changed and no deployment was initiated in this handoff. Git source is linked by commit rather than copied into a potentially divergent standalone rewrite. Container network access could not clone GitHub; use the repository snapshot/checkout commands above for the exact source. The included QA artifact is historical evidence, not a new two-loop verification. The current live deployment SHA and actual native device behavior remain unverified here. Source comments identify R1.5 assets, but do not prove every individual SVG matches the final owner-approved revision; verify the complete asset manifest before packaging. This is a technical developer handoff, not a manufacturing specification or final product launch approval.
