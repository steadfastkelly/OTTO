# Otto Mahjong: standing design and QA chart

## Scope
Vignette landing page, plain HTML/CSS/JavaScript, Three.js and GSAP. Mobile first; desktop and reduced-motion layouts also required. Primary tasks: understand the product and its construction, explore the tile artwork, and reach confirmed purchase information.

## Accepted brand decisions
- Original Otto marks and approved SVGs only. No competitor artwork, photography, or packaging represented as Otto product.
- Ivory, midnight navy, warm clear acrylic, bronze underlay; approved exterior geometry 22.225 x 31.75 x 14 mm, 2 mm corner radius and bevel, three equal layers. Rendering recess depths are not manufacturing dimensions.
- Jost and Cormorant Garamond, warm directional studio lighting, editorial spacing. Existing tracked chapter labels are intentional.
- Existing hero interaction, orbital handoff and native scroll release are protected. On mobile keep tile silhouettes clear of the logo.
- No invented product contents, testimonials, price, purchase destination or packaging specifications.

## Required review for every code change
Apply the user-supplied unslop-anything v3.4.1 (source snapshot d215579afbd14c100fc141a4fc18e7abf2278164). Read SKILL.md, reference/web.md and reference/profiles.md. Use treat for approved changes, scan for code-only checks. Preserve the brand and avoid unrelated refactors. Run the static detector on changed website sources, triage hits in context; inspect actual Playwright captures and verify mobile layout and interactions. Report unresolved findings and untested dimensions rather than declaring success prematurely.

## Mandatory two-loop visual release gate (owner direction)
- Loop 1: render actual implementation in browser, inspect full-resolution hero, material reveal, reverse rotation, orbit handoff/release and all changed macro shots. Review source for geometry, contact, intersections, shadow direction/penumbra, acrylic transmission, highlights, recess occlusion, original artwork and mobile logo clearance. Log defects; correct them before proceeding.
- Loop 2: rebuild the corrected revision, capture fresh browser evidence and inspect it again against the product references. Recheck forward/reverse motion and affected mobile and desktop layouts, accessibility and performance as appropriate. Run Unslop again; distinguish static/functional passes from photographic acceptance.
- Do not present a new preview as ready before both loops have been completed on the candidate. If blocked, report what is unverified and withhold the new preview. Do not equate image contrast, shader parameters or a green CI result with realistic appearance. Avoid publishing unreviewed renderer changes to the user-facing preview; use a candidate branch or local browser when available. Native iOS testing must be explicitly distinguished from Chromium mobile emulation.
- Baseline review of run 47659616007: both mobile jobs passed, logo clearance passed, detector reported one minor colored-glow hit in fallback CSS. Visual review failed: macro reverse too dark, profile stack appears unsupported with hard detached-looking shadows, engraving crop is cramped, family image uses hard shadows, and hero paint can reflect too broadly while clear acrylic edges look pale/opaque. Correct these before approving close-ups. No rendering acceptance inferred from this baseline.

## Packaging and continuation (owner-approved direction)
- V4 browser renders are the visual source of truth, not generated concepts. Preserve original logo and SVGs, established typography and directional lighting, hero and Set scroll choreography. Packaging reference is for materials and unboxing only.
- Midnight navy soft-touch wrapped rigid book-style box, blind exterior branding, charcoal foam with opposing finger access, removable accessory tray above the tile foam. Four shrink-wrapped flat lays of 40 tiles, 160 total: Craks, Bams, Dots and mixed/blanks. Exact per-face manifest is unconfirmed. Candidate fit: two bays with two packs each, 370.55 × 247.85 × 69 mm, 30 mm tray, 25 mm finger cutouts. All tolerances are provisional.
- Four 5 × 7 inch guide cards in sleeve, two shuffler paddles beneath, dice pouch, proposed Charleston coins, one bronze collectible tile with recessed coil on both faces. Compact sticks remain optional pending functional dimensions. Do not substitute unapproved artwork or describe provisional renders as final products.
- Latest failed run 47666766707: phone screenshots show existing hero/Set intact; macro crop tight. Gallery screenshot timed out. Candidate now pauses the offscreen hero and retains native browser captures. No visual acceptance until both review loops are complete.
