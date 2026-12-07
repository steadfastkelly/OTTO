# State

Last updated: 2026-12-06

## Where things stand
- **Business:** no factory quote, no sample, no price, no ship date, no fulfilment plan. The website is ahead of the product.
- **Repo:** all work is on `claude/bold-gauss-82b895` in steadfastkelly/OTTO. Nothing is deployed. The public site at ottomahjong.github.io is the old version.
- **Artwork registry:** fixed. All 60 approved SVGs load lazily from `vignette-v4/artwork-registry.js`, built by `node tools/build-artwork-registry.mjs`.
- **Packaging 3D:** rebuilt to box revision 5 and rendering at 390, 360 and 1440 with no errors. Reads as a CAD study, not photography.
- **Box diagram:** `docs/packaging/index.html`, published as artifact "Vignette Box Anatomy". No open questions.
- **Landing page:** audited, nothing fixed yet. See audit-2026-12.md.

## Recommended next steps, awaiting owner's choice
1. Draft a factory quote pack (tile spec, 60 artworks, box diagram, quantities 100/300/500, three tiers: tiles only, tiles + pouch + dice, full box).
2. Verify supplier leads in market.md.
3. Add a waitlist call to action. Needs: where signups go.
4. Pause render polish until a physical sample exists.

## Known defects
- Clear acrylic back reads opaque brown in hero/reverse and pale in the Set. Touches hero materials, needs explicit approval.
- Packaging: box reads near-black not navy, soft goods look fake, tray contents too small to read, closed shot letterboxed on mobile.
- QA workflow assertions updated for the new box but not run in CI.
- One Unslop detector hit (colored glow shadow, `vignette-v4/index.html`), not triaged.

## Not verified
- Native iOS. Throttled mobile load (no Lighthouse run). First-frame cost of three.js (about 200 KB wire, 1.27 MB parsed).
