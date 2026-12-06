# Prompt for Claude Design

Copy everything below into Claude Design.

---

Build a design system for **Otto**, a design-forward American Mahjong brand. I need it as a cohesive visual reference — color tokens, type scale, component library, and a few example screens — that a designer or developer could hand off from directly.

## Brand Position

Otto makes a fully cohesive Mahjong system — tiles, mat, racks, and accessories designed together in one conversation, not assembled from separate sources. It's mid-century modern as a belief system, not a trend: functional, democratic, built to last. If competitors feel Palm Beach, Otto feels Bauhaus. If others feel Anthropologie, Otto feels Aesop.

The core idea: Mahjong forces presence. You can't scroll your phone while playing. Otto designs objects worthy of that.

Flagship products: **Vignette**, a 166-tile flagship set (bone and indigo bodies, copper base, recessed engraving with paint infill — not flat printing), and **Little Table**, a stepping-stone game for kids that bridges into the full adult set.

Primary audience: design-conscious millennial women, 30s–early 40s, tomboyish/gender-neutral aesthetic preference, tired of pastel "girls night" Mahjong branding. Secondary: the design-minded partner who gets pulled in. The system needs to read as considered, not luxury-coded, not girlish, not corporate.

## Voice, in one line
Direct. Specific. Warm but restrained. Never cute, never over-explaining, never trying too hard.

## Color System

Build the palette around these existing tokens (already WCAG 2.1 AA-audited — preserve the contrast relationships):

**Neutral / ink**
- Ink (primary text on light): `#1A1A1C`
- Bone (light text on dark): `#E7E7E7`
- Warm white (page bg): `#E8EEF2`
- Stone (muted text on light, 4.9:1): `#5e574f`

**Indigo / night**
- Night (primary dark bg): `#1A2137`
- Range from `#1A2137` (900) down to `#E8EEF2` (50)

**Forest** (waitlist/CTA bg): `#163224`, ranging to `#D0DDD4`

**Copper / walnut** (primary accent)
- Walnut (primary accent): `#AF6B4F`
- Walnut light (hover states): `#C9937D`
- Walnut on light bg (7.47:1): `#694131`
- Walnut on dark bg (7.50:1): `#D5A896`
- Label ink (small label text on light, 4.7:1): `#6b4e2a`

Rule to encode in the system: **never use rgba opacity for text color** — always solid, pre-computed accessible values. No rendered text below 0.8rem anywhere.

A secondary warmer palette exists for the Little Table sub-brand (same family, shifted toward the copper-tint end): bg `#F6E8E2`, rust `#AF6B4F`, sage `#627E70`, ink `#1A2137`, sand `#D5A896`.

## Typography

- **Display / UI:** Futura (fallback: Futura PT → Jost → Century Gothic → Trebuchet MS), weight 400 for headlines, 700 for labels/buttons/nav. Sentence case for body headlines, Title Case reserved for nav/labels only.
- **Body:** Cormorant Garamond, weight 300, 1rem–1.2rem. Italic used sparingly inside headlines as a decorative accent on the single most resonant word or phrase — not the whole line.
- Type scale: H1 clamp(2.8rem, 5vw, 5rem), H2 clamp(2rem, 3vw, 3.5rem), H3 1.15–1.3rem, eyebrows/labels 0.8rem minimum (hard floor, WCAG).

## Components to include

- Navigation bar: frosted-glass fixed header, wordmark left, uppercase Futura Bold links, "Join Waitlist" CTA button
- Footer: 3-column, dark bg, tagline "One Table. Three Others."
- Waitlist / email capture form: inline input + button, visible success/error states, always with a label (visually hidden is fine)
- FAQ accordion: real `<button>` triggers, plus/minus icon, expand/collapse
- Product card: image area (3:4), name, short description, price or "Pricing TBD," "Coming Soon" badge in walnut/bone
- Section label / eyebrow: small caps, wide tracking, walnut-on-light or walnut-on-dark depending on background
- Buttons: primary (night bg / bone text), secondary/outline
- A stat block (e.g. "4 players / One system / 166 tiles / 0 compromises")

## Visual direction for any illustration or imagery placeholders

Mid-century gouache illustration style, referencing 1950s–60s American advertising. Warm, inhabited scenes — people at a table, lamplight. Circular crop frames with a white border. Product photography direction: walnut surfaces, linen, natural light, editorial flat lay. Avoid: pastels, script fonts, resort/preppy styling, neons, stock-photo energy.

## What to produce

1. A color token sheet showing the full ramp with contrast pairings labeled
2. A type scale showing all roles at actual size
3. The component library above, in both light (`--warm-white`) and dark (`--night`) contexts
4. One example composed screen (a product card grid or a hero section) using the system end to end

Keep the whole thing restrained and architectural — the system itself should demonstrate the "considered, not decorative" philosophy it's describing.
