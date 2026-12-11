# Taste file: what the owner finds beautiful

Every loop reviewer reads this before judging a capture. It holds the owner's own verdicts. Add to it; never delete a verdict.

## Mood targets (owner rule, 2026-12-07)

Three concept renders in `handoff/reference/mood/`. They are AI-generated. The owner allows them as targets for LOOK ONLY.

| Take from them | Never take from them |
|---|---|
| Amber colour and how deep it goes at the edges | Geometry, proportions, bevel size |
| Soft studio light, broad highlights, gentle contact shadows | The separate copper plate (the bronze is a thin coating, no fourth layer) |
| Gloss level of the amber, satin brushed bronze under it | The shape or line weight of the mark (use the approved SVG) |
| How the mark reads: crisp, lit on one wall, shadowed on the other | Tile counts, layouts, the grey or navy sets, any text |
| Overall mood: warm, calm, expensive | Anything that contradicts the tile specification |

What each one shows:

- `mood-1-exploded-on-grid.jpg`: the layers apart. Amber glows from inside and is lighter in the middle of the slab than at its edges. Ivory and navy are matte-satin with soft highlights on the bevels.
- `mood-2-field-of-tiles.jpg`: the assembled tile, back up. Face-on the amber is pale peach over brushed bronze; side walls are deep orange. The mark is crisp, with a second soft image of it on the bronze below.
- `mood-3-floating-layers.jpg`: amber against navy. Strong warm glow, bright edge highlights, soft falloff into the dark ground.

How a reviewer uses them: open the capture and the nearest mood image side by side. Say in one line which is warmer, glossier, softer-lit. "Closer than last round" is a pass for look. A pixel match is not the goal and a script result is not a look.

## Owner verdicts

Newest last. Format: date, what was shown, the pick, the owner's words.

- 2026-12-07: earlier phone screenshots of the first deployed build: "This was when it was rendered at its best."
- 2026-12-07: desktop hero tile: "That's gigantic." Now 30% smaller on desktop.
- 2026-12-07: amber over clear for the back layer.
- 2026-12-07: wants "upscale mid century warmth and inviting", with period patterns and textures.
- 2026-12-07: section 06, with a reference image of a game table: wants that fidelity for the 3D table, and an authentic American game in the middle of play: walls with one curtsied, hands on walnut racks with magnetic pushers, discards in the middle, the dice off to the side and the bronze stainless dealer tile by the dealer's rack. Positions in the image are not to be copied; keep our perspective and proportions and show only the pieces in our set.
- 2026-12-08: photography reference folder "Mahjong Photograohy Inspo" (Dropbox id `id:lqmvqdgvWUAAAAAAAB2Hvg`, next to the skill library; reach it through the Dropbox connector, never write its link here). 41 images, for realism and pose ideas for the whole product, packaging renders first. Most are other brands' product photos: take light, camera, surface, depth of field and arrangement only, never their tiles, art, colours, props or logos. Three are the owner's own mood renders (same as `handoff/reference/mood/`). Patterns worth taking: overhead knolling of every piece on one surface; low camera with shallow depth of field; tiles poured from a pouch; a dice pouch with two dice beside it; a rack with tiles standing and a few loose in front; one soft side light with a deep, soft shadow on a plain or felt surface.
- 2026-12-10: wants tile buttons: bronze dealer-tile primary, solid dark rounded secondary, bold caps with loose tracking (Futura Bold; Jost Bold stands in until a web licence is bought). The old square buttons "look outdated".
- 2026-12-09: v5 turning tile: too blown out. It should slide in beside the statement above it, one continuous scroll story, "not sectioned out". "The tile is the focal point... It's THE moneymaker. Make it feel like it."
- 2026-12-09: Distinct by design: zoom and text change are right. It must sit on the site background, not in a container, and each lifted row casts its shadow on the rows below.
- 2026-12-10: the brushed "gray box" on the amber back must go. Satin bronze softened it; it is still visible.
- 2026-12-10: the goal for the whole page: "get as close to that [Apple] immersive experience as possible." Rules in [motion.md](motion.md).

## Deal-breakers

- **No strokes on buttons, ever** (owner, 2026-12-10: "Never build buttons like this ever again. It's ai slop."). No borders, inner rims, highlight lines or one-sided edges. A solid face, rounded corners, one focus ring with an equal gap on every side. Stop adding borders to things by default.
- **No sharp edges against rounded ones, ever** (owner, 2026-12-10: "NEVER put sharp edges against a rounded corner box or container ever again. This is another junior designer, ai slop habit."). Rounded corners apply to almost every container: fields at `radius-button` (8px) like buttons; cards, panels, swatches and coloured grounds that hold a control at `radius-card` (16px); media at `radius-media`. An outer corner is never smaller than the corners inside it. Square (`radius-none`) is for hairline rules only. Check every new card, field and panel for this before showing it.

Ask the owner for two more.
