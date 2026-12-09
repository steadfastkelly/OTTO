// Print and build dielines for the Vignette packaging, in millimetres at true scale.
// Run: node tools/dielines.mjs  -> docs/manufacturing/dielines/<part>.svg and parts.json (read by index.html).
// Construction assumptions are marked ASSUME and listed on the page. The factory's own board and wrap allowances win.
import fs from 'node:fs';
const out = new URL('../docs/manufacturing/dielines/', import.meta.url);

const B = 3;            // ASSUME case and lid greyboard, mm
const TB = 2;           // ASSUME tray and sleeve greyboard, mm
const TURN = 15;        // ASSUME wrap turn-in, mm
const BLEED = 3;        // print bleed, mm
const HINGE = 2 * B;    // ASSUME hinge gap between case boards, mm
const BOX = { w: 409, d: 213, h: 75, flap: 45 };  // approved outside size

const C = { cut: '#111', bleed: '#d0342c', fold: '#1f5fbf', safe: '#2e8b57', glue: '#e8b100', board: '#e9dcc4', turn: '#dcdcdc', dim: '#555', art: '#f3efe7' };
const n = v => +v.toFixed(2);
const rect = (x, y, w, h, s = {}) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" ${attrs(s)}/>`;
const line = (x1, y1, x2, y2, s = {}) => `<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" ${attrs(s)}/>`;
const path = (d, s = {}) => `<path d="${d}" ${attrs(s)}/>`;
const text = (x, y, t, s = {}) => `<text x="${n(x)}" y="${n(y)}" ${attrs({ 'font-size': 6, fill: C.dim, 'text-anchor': 'middle', ...s })}>${t}</text>`;
function attrs(s) { return Object.entries({ fill: 'none', ...s }).map(([k, v]) => `${k}="${v}"`).join(' '); }
const CUT = { stroke: C.cut, 'stroke-width': .5 };
const BLD = { stroke: C.bleed, 'stroke-width': .4, 'stroke-dasharray': '3 2' };
const FOLD = { stroke: C.fold, 'stroke-width': .5, 'stroke-dasharray': '5 2 1 2' };
const SAFE = { stroke: C.safe, 'stroke-width': .35, 'stroke-dasharray': '1 1.5' };
const GLUE = { fill: 'url(#glue)' };
const inch = mm => (mm / 25.4).toFixed(2);
const lab = mm => `${n(mm)} mm (${inch(mm)} in)`;

// Dimension line with end ticks and a label, offset off to one side.
function dim(x1, y1, x2, y2, off = 10, t = null) {
  const h = y1 === y2, label = t || lab(Math.hypot(x2 - x1, y2 - y1));
  if (h) { const y = y1 + off; return line(x1, y, x2, y, { stroke: C.dim, 'stroke-width': .25 }) + line(x1, y - 2, x1, y + 2, { stroke: C.dim, 'stroke-width': .25 }) + line(x2, y - 2, x2, y + 2, { stroke: C.dim, 'stroke-width': .25 }) + text((x1 + x2) / 2, y - 1.5, label); }
  const x = x1 + off; return line(x, y1, x, y2, { stroke: C.dim, 'stroke-width': .25 }) + line(x - 2, y1, x + 2, y1, { stroke: C.dim, 'stroke-width': .25 }) + line(x - 2, y2, x + 2, y2, { stroke: C.dim, 'stroke-width': .25 }) + text(x - 1.5, (y1 + y2) / 2, label, { transform: `rotate(-90 ${n(x - 1.5)} ${n((y1 + y2) / 2)})` });
}
const roundRect = (x, y, w, h, r, s) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${r}" ${attrs(s)}/>`;
const defs = `<defs><pattern id="glue" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="4" height="4" fill="#fff6cc"/><line x1="0" y1="0" x2="0" y2="4" stroke="${C.glue}" stroke-width="1"/></pattern></defs>`;

const parts = [];
function part(id, title, w, h, body, notes, pad = 30) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-pad} ${-pad} ${n(w + 2 * pad)} ${n(h + 2 * pad)}" width="${n(w + 2 * pad)}mm" height="${n(h + 2 * pad)}mm" font-family="Helvetica, Arial, sans-serif">${defs}<title>${id} ${title}</title>${body}</svg>`;
  fs.writeFileSync(new URL(`${id}.svg`, out), svg);
  parts.push({ id, title, file: `${id}.svg`, notes });
}

// P1 Case wrap: flap | lid | spine | base boards laid out flat, wrapped by one printed sheet.
{
  const rows = [['Front flap', BOX.flap], ['Lid', BOX.d], ['Spine', BOX.h], ['Base', BOX.d]];
  const boardH = rows.reduce((a, r) => a + r[1], 0) + HINGE * (rows.length - 1);
  const W = BOX.w + 2 * TURN, H = boardH + 2 * TURN;
  let b = rect(-BLEED, -BLEED, W + 2 * BLEED, H + 2 * BLEED, BLD) + rect(0, 0, W, H, { fill: C.art });
  // Mitred corners: cut 45° so turn-ins meet without bulk.
  const m = TURN + B;
  b += path(`M${m} 0 H${W - m} L${W} ${m} V${H - m} L${W - m} ${H} H${m} L0 ${H - m} V${m} Z`, CUT);
  let y = TURN;
  for (const [name, h] of rows) {
    b += rect(TURN, y, BOX.w, h, { fill: C.board, opacity: .55, stroke: C.fold, 'stroke-width': .3 });
    b += text(TURN + BOX.w / 2, y + h / 2 + 2, `${name} board ${BOX.w} × ${h} × ${B} mm`, { 'font-size': 7, fill: '#333' });
    y += h + HINGE;
    if (y < H - TURN) b += rect(TURN, y - HINGE, BOX.w, HINGE, GLUE) ;
  }
  b += line(TURN, 0, TURN, H, FOLD) + line(W - TURN, 0, W - TURN, H, FOLD) + line(0, TURN, W, TURN, FOLD) + line(0, H - TURN, W, H - TURN, FOLD);
  // Exterior mark on lid, and magnets in flap.
  const lidY = TURN + BOX.flap + HINGE;
  b += `<circle cx="${TURN + BOX.w / 2}" cy="${lidY + BOX.d / 2}" r="30" fill="none" stroke="#7a4b30" stroke-width=".4" stroke-dasharray="2 1"/>` + text(TURN + BOX.w / 2, lidY + BOX.d / 2 + 38, 'Blind deboss, mark 60 mm, 0.5 mm deep, no ink', { 'font-size': 5.5 });
  for (const mx of [-120, 120]) b += `<circle cx="${TURN + BOX.w / 2 + mx}" cy="${TURN + BOX.flap - 14}" r="6" fill="#bbb" stroke="#333" stroke-width=".3"/>` + text(TURN + BOX.w / 2 + mx, TURN + BOX.flap - 24, 'Magnet', { 'font-size': 5 });
  b += dim(0, H, W, H, 14, `Wrap trim ${lab(W)}`) + dim(W, 0, W, H, 16, `Wrap trim ${lab(H)}`) + dim(TURN, 0, TURN + BOX.w, 0, -12, `Boards ${lab(BOX.w)}`);
  part('P1-case-wrap', 'Case wrap and boards (outside of box)', W, H, b, [
    `Wrap: 157 gsm art paper, navy soft-touch lamination, printed solid navy, flat trim ${lab(W)} × ${lab(H)}, plus ${BLEED} mm bleed.`,
    `Boards: ${B} mm greyboard, ${BOX.w} wide: flap ${BOX.flap}, lid ${BOX.d}, spine ${BOX.h}, base ${BOX.d}. Hinge gaps ${HINGE} mm (ASSUME 2 × board).`,
    `Turn-in ${TURN} mm on all four edges, corners mitred at 45° so the turn-ins butt cleanly.`,
    'Glue: full coverage animal or PVA glue on the wrap back; boards placed into the wet wrap; hinge gaps glued so the wrap bonds to itself and flexes.',
    'Magnets: two Ø12 × 2 mm neodymium discs (ASSUME) sunk into the flap board, 14 mm from its free edge, 120 mm either side of centre. Mating pair in the tray front wall (P2).',
    'Inside faces are covered by liners P3 after wrapping.']);
}

// P2 Base tray: four-wall tray glued into the case, wrapped in a cross-shaped sheet.
{
  const tw = BOX.w - 4, td = BOX.d - 2 * B - 1, th = BOX.h - 2 * B;   // ASSUME 2 mm side overhang, flap and spine boards at front and back
  const W = tw + 2 * (th + TURN), H = td + 2 * (th + TURN);
  const x0 = th + TURN, y0 = th + TURN;
  let b = '';
  const cross = `M${x0} 0 H${x0 + tw} V${y0} H${W} V${y0 + td} H${x0 + tw} V${H} H${x0} V${y0 + td} H0 V${y0} H${x0} Z`;
  b += `<path d="${cross}" fill="${C.art}" stroke="none"/>`;
  // 15 mm corner tabs on the long walls wrap round the corners.
  for (const [x, y, w, h] of [[x0 - TURN, TURN, TURN, th], [x0 + tw, TURN, TURN, th], [x0 - TURN, y0 + td, TURN, th], [x0 + tw, y0 + td, TURN, th]]) b += rect(x, y, w, h, { ...GLUE, stroke: C.cut, 'stroke-width': .5 });
  b += `<path d="${cross}" ${attrs(CUT)}/>`;
  b += rect(x0, y0, tw, td, { fill: C.board, opacity: .5 }) + text(x0 + tw / 2, y0 + td / 2, `Tray floor ${tw} × ${td} × ${TB} mm`, { 'font-size': 7, fill: '#333' });
  for (const [x1, y1, x2, y2] of [[x0, y0, x0 + tw, y0], [x0, y0 + td, x0 + tw, y0 + td], [x0, y0, x0, y0 + td], [x0 + tw, y0, x0 + tw, y0 + td]]) b += line(x1, y1, x2, y2, FOLD);
  for (const [x1, y1, x2, y2] of [[x0, TURN, x0 + tw, TURN], [x0, H - TURN, x0 + tw, H - TURN], [TURN, y0, TURN, y0 + td], [W - TURN, y0, W - TURN, y0 + td]]) b += line(x1, y1, x2, y2, FOLD);
  b += text(x0 + tw / 2, TURN + th / 2, `Rear wall ${th} high`, { 'font-size': 6 }) + text(x0 + tw / 2, y0 + td + th / 2, `Front wall ${th} high, magnets behind wrap`, { 'font-size': 6 });
  b += dim(0, H, W, H, 14) + dim(W, 0, W, H, 16) + dim(x0, y0, x0 + tw, y0, -th - TURN - 10, `Tray outside ${lab(tw)}`);
  part('P2-tray-wrap', 'Base tray wrap and tray blank', W, H, b, [
    `Tray outside ${tw} × ${td} × ${th} mm, ${TB} mm greyboard, V-grooved corners taped before wrapping.`,
    `Wrap: same navy paper as P1. Walls ${th} mm, turn-in ${TURN} mm over the top edge into the tray. Corner tabs ${TURN} mm (hatched) glue round the corners.`,
    `Interior after board and wrap: about ${tw - 2 * (TB + .5)} × ${td - 2 * (TB + .5)} × ${th - TB} mm. The fit study needs 403 × 207 × 69. See the fit warning.`,
    'Glue the finished tray into the case: base board full glue, rear wall to spine.']);
}

// P3 Liners: lid, flap and spine inside faces.
{
  const L = [['Lid liner, windowpane print, copper foil panel', 403, 207], ['Flap liner, plain navy', 403, BOX.flap - 6], ['Spine liner, plain navy', 403, BOX.h - 6]];
  let y = 0, b = '';
  for (const [name, w, h] of L) {
    b += rect(-BLEED, y - BLEED, w + 2 * BLEED, h + 2 * BLEED, BLD) + rect(0, y, w, h, { fill: C.art, ...CUT }) + rect(5, y + 5, w - 10, h - 10, SAFE) + text(w / 2, y + h / 2 + 2, `${name}: ${w} × ${h} mm`, { 'font-size': 7, fill: '#333' });
    if (h > 100) b += rect(w / 2 - 75, y + h / 2 - 32, 150, 40, { stroke: '#a8693f', 'stroke-width': .5, fill: 'none' }) + text(w / 2, y + h / 2 - 10, 'Hot foil panel 150 × 40, "One Table. Three Others."', { 'font-size': 5.5 });
    y += h + 20;
  }
  part('P3-liners', 'Inside liners for lid, flap and spine', 403, y - 20, b + dim(0, 0, 403, 0, -12), [
    `157 gsm art paper, matte lamination, ${BLEED} mm bleed, trimmed to size. Each liner sits 3 mm inside the board edge so it covers the raw turn-in edge.`,
    'Lid liner: windowpane pattern, CMYK plus one metallic bronze spot. Copper hot foil text on a plain navy panel.',
    'Glue: full coverage, applied after the case is wrapped and the tray is fitted.']);
}

// S1 Belly band: wraps round the closed box the short way, seals the flap shut for Amazon.
{
  const w = 2 * (BOX.d + BOX.h) + 20, h = 60;
  let b = rect(-BLEED, -BLEED, w + 2 * BLEED, h + 2 * BLEED, BLD) + rect(0, 0, w, h, { fill: C.art, ...CUT }) + rect(w - 20, 0, 20, h, GLUE);
  let x = 0;
  for (const [name, s] of [['Lid', BOX.d], ['Front', BOX.h], ['Base', BOX.d], ['Back', BOX.h]]) { b += text(x + s / 2, h / 2 + 2, name, { 'font-size': 7 }); x += s; if (x < w - 20) b += line(x, 0, x, h, FOLD); }
  b += rect(5, 5, w - 30, h - 10, SAFE) + dim(0, h, w, h, 12) + dim(w, 0, w, h, 10);
  part('S1-belly-band', 'Belly band', w, h, b, [
    `250 gsm uncoated ivory card, windowpane print, product name in navy. Trim ${lab(w)} × 60 mm, ${BLEED} mm bleed.`,
    'Four light scores at the box edges. 20 mm overlap (hatched) closes with a removable glue dot or a kiss-cut seal sticker: it must hold the magnetic flap shut in transit (Amazon rule) and peel without tearing the wrap.']);
}

// A1 Guide sleeve: two boards and a spine, open on the right short edge for the cards.
{
  const bw = 184, bh = 133, sp = 5, W = 2 * bw + sp + 2 * TB + 2 * TURN, H = bh + 2 * TURN;
  let b = rect(-BLEED, -BLEED, W + 2 * BLEED, H + 2 * BLEED + 2 * 20, BLD) + rect(0, 0, W, H, { fill: C.art, ...CUT });
  let x = TURN;
  for (const [name, w] of [['Back board', bw], ['', TB], ['Spine', sp], ['', TB], ['Front board, blind-debossed mark', bw]]) { if (name) b += rect(x, TURN, w, bh, { fill: C.board, opacity: .5 }) + text(x + w / 2, TURN + bh / 2, name === 'Spine' ? '' : name, { 'font-size': 6.5, fill: '#333' }); x += w; }
  b += line(TURN, 0, TURN, H, FOLD) + line(W - TURN, 0, W - TURN, H, FOLD) + line(0, TURN, W, TURN, FOLD) + line(0, H - TURN, W, H - TURN, FOLD);
  // Gusset strips top and bottom of the back board, 5 mm, glue to the front board inside.
  for (const y of [-20, H]) b += rect(TURN, y, bw, 20, { ...GLUE, stroke: C.cut, 'stroke-width': .5 }) + text(TURN + bw / 2, y + 12, 'Gusset 5 mm + 15 mm glue tab', { 'font-size': 5.5 });
  b += dim(0, H + 20, W, H + 20, 12) + dim(W, 0, W, H, 12);
  part('A1-guide-sleeve', 'Guide sleeve wrap', W, H, b, [
    `Two ${TB} mm boards ${bw} × ${bh} mm and a ${sp} mm spine, navy soft-touch wrap, windowpane paper liner inside. Open on the right short edge.`,
    'Top and bottom gussets close the long edges so the four cards cannot fall out. Inside clearance for 177.8 × 127 cards: 3 mm each way.',
    'Front board: blind-debossed mark, 30 mm, centred.'], 40);
}

// A2 Tile key card.
{
  const w = 177.8, h = 127;
  const b = rect(-BLEED, -BLEED, w + 2 * BLEED, h + 2 * BLEED, BLD) + roundRect(0, 0, w, h, 3, { fill: C.art, ...CUT }) + roundRect(5, 5, w - 10, h - 10, 1, SAFE) + text(w / 2, h / 2, 'Tile key artwork (guide-card PDF)', { 'font-size': 7 }) + dim(0, h, w, h, 10) + dim(w, 0, w, h, 10);
  part('A2-tile-key-card', 'Tile key card', w, h, b, ['400 gsm uncoated ivory or white card, CMYK one side, 3 mm bleed, 5 mm safe area, die-cut 3 mm round corners. Four per set, identical.']);
}

// A3 Shuffler: acrylic cut path with slot, print area.
{
  const w = 177.8, h = 127, r = 12, sy = 14, sw = 150, sh = 6;
  let b = roundRect(0, 0, w, h, r, { fill: '#1a2137', ...CUT }) + roundRect((w - sw) / 2, sy - sh / 2, sw, sh, 3, { fill: '#fff', ...CUT });
  b += roundRect(1, 1, w - 2, h - 2, r - 1, SAFE) + text(w / 2, h / 2, 'Print area: ivory and bronze, both sides', { 'font-size': 7, fill: '#f5eddf' });
  b += dim(0, h, w, h, 10) + dim(w, 0, w, h, 10) + dim((w - sw) / 2, 0, (w + sw) / 2, 0, -8, `Slot ${sw} × ${sh} mm, R3 ends`) + dim(0, 0, 0, sy, -10, `${sy} mm to slot centre`);
  part('A3-shuffler', 'Shuffler cut path', w, h, b, [
    'Navy cast acrylic 2.5 mm (ASSUME, factory to confirm), laser or CNC cut, flame or diamond polished edges, 12 mm corners.',
    'Print: UV flatbed after cutting, kept 1 mm inside every cut edge (green dotted line), or printed on sheet before cutting with 2 mm bleed. Factory to advise.',
    'Four per set, wind letters E, S, W and N. Backs share the rule text; only the wind letter changes.']);
}

// T2 Tile pack band, round 40 tiles upright 8 × 5.
{
  const pw = 8 * 22.225 + .2, pd = 5 * 14 + .2, w = 2 * (pw + pd) + 15, h = 30;
  let b = rect(-BLEED, -BLEED, w + 2 * BLEED, h + 2 * BLEED, BLD) + rect(0, 0, w, h, { fill: C.art, ...CUT }) + rect(w - 15, 0, 15, h, GLUE);
  let x = 0; for (const s of [pw, pd, pw, pd]) { x += s; if (x < w - 15) b += line(x, 0, x, h, FOLD); }
  b += dim(0, h, w, h, 10);
  part('T2-pack-band', 'Tile pack band', w, h, b, [`120 gsm uncoated paper, windowpane print, ${BLEED} mm bleed. Wraps a shrink-wrapped pack of 40 tiles (${n(pw)} × ${n(pd)} mm) the long way round, 15 mm glue overlap. Four per set.`]);
}

// P4 and P5: EVA insert and accessory tray, top views with cut depths.
{
  const iw = 403, ih = 207, ww = 181, wh = 162, sm = 12.5, fm = 15, dv = 16, nr = 12.5;
  let b = rect(0, 0, iw, ih, { fill: '#cfcac4', ...CUT });
  for (const x of [sm, sm + ww + dv]) { b += rect(x, ih - fm - wh, ww, wh, { fill: '#9f9a94', ...CUT }) + text(x + ww / 2, ih - fm - wh / 2, `Well ${ww} × ${wh} × 30 deep`, { 'font-size': 7, fill: '#222' }); b += path(`M${x + ww / 2 - nr} ${ih - fm - wh} A${nr} ${nr} 0 0 1 ${x + ww / 2 + nr} ${ih - fm - wh}`, CUT); }
  b += text(iw / 2, 12, 'Rear (hinge side). 25 mm finger notches on rear edges only', { 'font-size': 6 }) + dim(0, ih, iw, ih, 10) + dim(iw, 0, iw, ih, 10);
  part('P4-base-insert', 'Base insert, top view', iw, ih, b, ['High-density EVA, 34 mm total: 4 mm floor under 30 mm wells. Die cut, laminated in two layers if needed. Premium: forest green flocking on all visible faces.', 'Sizes follow the approved fit study. Real interior may be smaller: see the fit warning.']);
}
{
  // Layout on a 21.3 mm outer margin and 12 mm webs: sleeve well on the left, rods over the dice and dealer on the right. SVG y runs from the rear (hinge) edge.
  const tw = 401, th = 205, WEB = 12, r = 12.5, M = (tw - 188 - 14 - 156.4) / 2;
  const sl = { x: M, y: (th - 137) / 2, w: 188, h: 137, d: 16, t: 'Sleeve and 4 shufflers' };
  const cx = sl.x + sl.w + WEB + 2, cw = 156.4, ch = 4 * 7 + 3 * 8;
  const colH = ch + WEB + 95, cy = (th - colH) / 2;
  const dice = { x: cx, y: cy + ch + WEB, w: 80, h: 95, d: 22, t: 'Dice pouch' };
  const deal = { x: cx + 80 + (cw - 80 - 25) / 2, y: dice.y + (95 - 34.5) / 2, w: 25, h: 34.5, d: 6, t: 'Dealer' };
  const WELL = { fill: '#9f9a94', ...CUT };
  let b = rect(0, 0, tw, th, { fill: '#cfcac4', ...CUT });
  // Finger notch: a half circle cut into the foam beside a well, down to the well floor.
  const notch = (x, y, rr, up) => path(`M${n(x - rr)} ${n(y)} A${rr} ${rr} 0 0 ${up ? 1 : 0} ${n(x + rr)} ${n(y)} Z`, WELL);
  b += notch(sl.x + sl.w / 2, sl.y, r, 1) + notch(sl.x + sl.w / 2, sl.y + sl.h, r, 0) + notch(dice.x + dice.w / 2, dice.y + dice.h, r, 0) + notch(deal.x + deal.w / 2, deal.y + deal.h, 9, 0);
  for (const v of [sl, dice, deal]) b += rect(v.x, v.y, v.w, v.h, WELL);
  for (let i = 0; i < 4; i++) b += rect(cx, cy + i * 15, cw, 7, WELL);
  // One thumb scoop across all four rod channels, so each rod lifts from the middle.
  b += roundRect(cx + cw / 2 - r, cy - 4, 2 * r, ch + 8, r, WELL);
  for (let i = 0; i < 4; i++) b += line(cx + cw / 2 - r, cy + i * 15 + 3.5, cx + cw / 2 + r, cy + i * 15 + 3.5, { stroke: '#6d6862', 'stroke-width': .3, 'stroke-dasharray': '1 1' });
  b += text(sl.x + sl.w / 2, sl.y + sl.h / 2 - 2, sl.t, { 'font-size': 7, fill: '#222' }) + text(sl.x + sl.w / 2, sl.y + sl.h / 2 + 7, `${sl.w} × ${sl.h} × ${sl.d} deep`, { 'font-size': 6, fill: '#222' });
  b += text(dice.x + dice.w / 2, dice.y + dice.h / 2 - 2, dice.t, { 'font-size': 6, fill: '#222' }) + text(dice.x + dice.w / 2, dice.y + dice.h / 2 + 6, `${dice.w} × ${dice.h} × ${dice.d} deep`, { 'font-size': 5.5, fill: '#222' });
  b += text(deal.x + deal.w / 2, deal.y - 9, 'Dealer', { 'font-size': 5, fill: '#222' }) + text(deal.x + deal.w / 2, deal.y - 3, '25 × 34.5 × 6', { 'font-size': 4.5, fill: '#222' });
  b += text(cx, cy + ch + 6, 'Rod channels 156.4 × 7 × 7', { 'font-size': 4.5, 'text-anchor': 'start' }) + text(cx + cw, cy + ch + 6, 'Thumb scoop Ø25, 12 deep', { 'font-size': 4.5, 'text-anchor': 'end' });
  b += text(sl.x + 2, sl.y - 3, 'Finger notch Ø25, both sides', { 'font-size': 4.5, 'text-anchor': 'start' });
  b += text(tw / 2, 8, 'Rear (hinge side)', { 'font-size': 5 }) + rect(0, th / 2 - 13, 5, 26, { fill: '#a8693f' }) + rect(tw - 5, th / 2 - 13, 5, 26, { fill: '#a8693f' });
  b += dim(0, th, tw, th, 10) + dim(tw, 0, tw, th, 10) + dim(0, sl.y - 8, M, sl.y - 8, -2, '21.3') + dim(sl.x + sl.w, th - 10, cx, th - 10, 0, '14');
  part('P5-accessory-tray', 'Lift-out accessory tray, top view', tw, th, b, ['EVA, 25 mm deep: 3 mm floor plus cut wells at the depths shown. Premium: 0.6 mm walnut veneer top, green flocked wells.', 'Well sizes are the approved fit-study sizes; only their placement changed. Layout: 21.3 mm (0.84 in) outer margin at the ends, 23 mm (0.91 in) front and rear, 12 to 14 mm (0.5 in) foam webs, all wells on two shared centre lines. No web thinner than 8 mm, so the foam does not tear.', 'Finger notches: Ø25 mm (1 in) half circles cut to the floor of the well they serve: both long sides of the sleeve well, the front of the dice well, the front of the dealer well (Ø18). One Ø25 thumb scoop, 12 mm deep, crosses the four rod channels at their middle.', 'Each part should sit at or just below the tray top when seated, so the lid closes without pressure: confirm with the sample.', 'Rust grosgrain lift tabs 15 mm wide on both short ends, glued under the veneer.']);
}

// S2 Shipping carton, FEFCO 0201 regular slotted case.
{
  const L = 439, Wd = 243, Hh = 105, gl = 35, fl = Wd / 2;
  const W = gl + 2 * (L + Wd), H = Hh + 2 * fl;
  let b = path(`M${gl} 0 H${W} V${H} H${gl} V${fl + Hh} L0 ${fl + Hh - 5} V${fl + 5} L${gl} ${fl} Z`, { fill: '#d8bf94', ...CUT });
  let x = gl;
  for (const [name, s] of [['Long side', L], ['End', Wd], ['Long side, FNSKU label here', L], ['End', Wd]]) { b += text(x + s / 2, fl + Hh / 2, name, { 'font-size': 8, fill: '#333' }); x += s; if (x < W) b += line(x, 0, x, H, FOLD) + line(x, 0, x, fl, CUT); }
  b += line(gl, fl, W, fl, FOLD) + line(gl, fl + Hh, W, fl + Hh, FOLD) + line(gl, 0, gl, H, FOLD) + rect(0, fl, gl, Hh, { ...GLUE, opacity: .7 });
  b += dim(0, H, W, H, 14) + dim(W, 0, W, H, 14);
  part('S2-shipping-carton', 'Shipping carton, FEFCO 0201', W, H, b, [
    `Inside ${L} × ${Wd} × ${Hh} mm (${inch(L)} × ${inch(Wd)} × ${inch(Hh)} in). Double-wall corrugated, ECT-32 or better. Blank shown at inside sizes; the factory adds its board allowances.`,
    'Glue or stitch the manufacturer\'s joint (hatched). One-colour print. Pulp or foam corners give 15 mm clearance all round.',
    'Keep the outside length under 457 mm (18 in) to stay in Amazon\'s large standard tier.'], 40);
}

// Section through the closed box, bottom to top, against the approved 75 mm outside height.
{
  const layers = [['Case base board', B, C.board], ['Tray floor board + wrap', TB + .5, '#d6c4a3'], ['Foam floor', 4, '#9f9a94'], ['Tile wells (two packs, 28 mm)', 30, '#cfcac4'], ['Accessory tray', 25, '#b9b3ab'], ['Folded tile pouch (allowance; estimate 10 to 12)', 8, '#2c3558'], ['Clearance', 2, '#ffffff'], ['Lid board', B, C.board]];
  const W = 240, total = layers.reduce((a, l) => a + l[1], 0), sc = 3, Hs = total * sc;
  let b = '', y = Hs;
  for (const [name, h, col] of layers) { y -= h * sc; b += rect(0, y, 90, h * sc, { fill: col, stroke: '#333', 'stroke-width': .4 }) + text(96, y + h * sc / 2 + 2, `${name}: ${h} mm`, { 'text-anchor': 'start', 'font-size': 6.5, fill: '#222' }); }
  b += line(-6, Hs - BOX.h * sc, 230, Hs - BOX.h * sc, { stroke: C.bleed, 'stroke-width': .6 }) + text(232, Hs - BOX.h * sc + 2, `Approved outside height ${BOX.h} mm`, { 'text-anchor': 'start', 'font-size': 6.5, fill: C.bleed });
  b += dim(0, 0, 0, Hs, -14, `${n(total)} mm needed`);
  part('X1-section', 'Section through the closed box', 330, Hs, b, [`Stack needs ${n(total)} mm against ${BOX.h} mm approved, before the pouch grows from 8 to the estimated 10 to 12 mm.`], 30);
}

fs.writeFileSync(new URL('parts.json', out), JSON.stringify(parts, null, 1));
const legend = [['Trim or cut', 'solid black'], ['Bleed, 3 mm past trim', 'red dashed'], ['Fold or score', 'blue dash-dot'], ['Safe area, keep text inside', 'green dotted'], ['Glue area', 'yellow hatched'], ['Board under the wrap', 'tan fill']];
const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const order = ['X1-section', 'P1-case-wrap', 'P2-tray-wrap', 'P3-liners', 'P4-base-insert', 'P5-accessory-tray', 'A1-guide-sleeve', 'A2-tile-key-card', 'A3-shuffler', 'T2-pack-band', 'S1-belly-band', 'S2-shipping-carton'];
const byId = Object.fromEntries(parts.map(p => [p.id, p]));
fs.writeFileSync(new URL('index.html', out), `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>Vignette packaging dielines and build notes</title>
<style>
@page{size:Letter landscape;margin:12mm}
body{margin:0;font:14px/1.5 -apple-system,"Segoe UI",Helvetica,Arial,sans-serif;color:#1a2137;background:#fbf8f2}
main{max-width:1100px;margin:0 auto;padding:36px 24px 80px}
h1{font-size:28px;margin:0 0 6px}h2{font-size:19px;margin:36px 0 8px;padding-top:12px;border-top:2px solid #1a2137;break-after:avoid}
.meta{color:#5b6072;margin:0 0 4px}.status{display:inline-block;margin:10px 0;padding:6px 10px;border:1px solid #8a5a3f;color:#8a5a3f;font-weight:600}
.warn{background:#fff;border-left:4px solid #d0342c;padding:12px 16px;margin:16px 0}
.note{background:#fff;border-left:3px solid #8a5a3f;padding:10px 14px;margin:12px 0}
section.part{break-inside:avoid;page-break-inside:avoid}
figure{margin:8px 0;background:#fff;border:1px solid #d9d3c7;padding:8px}figure img{width:100%;height:auto;display:block;max-height:640px;object-fit:contain}
ul{margin:6px 0 0;padding-left:20px}li{max-width:90ch}
.legend{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px 16px;margin:10px 0;padding:0;list-style:none}
.legend li{display:flex;gap:8px;align-items:center}.sw{width:34px;height:12px;flex:none}
table{border-collapse:collapse;width:100%;font-size:13px}th,td{text-align:left;padding:5px 8px;border-bottom:1px solid #d9d3c7;vertical-align:top}th{background:#efe9dd}
a{color:#1a2137}
@media(max-width:640px){.legend{grid-template-columns:1fr}table{display:block;overflow-x:auto}}
</style></head><body><main>
<h1>Vignette packaging: dielines and build notes</h1>
<p class="meta">Otto Mahjong · Version 1 · 8 December 2026 · Confidential · Companion to the kit specification</p>
<p class="meta">Every drawing is true scale in millimetres. Each is also a separate SVG file the factory can open in Illustrator or ArtiosCAD. Inches in brackets.</p>
<p class="status">Design intent for quotation and sampling. The factory's own dielines, from its real board and wrap thickness, replace these before printing.</p>

<h2>How to read the drawings</h2>
<ul class="legend">
<li><svg class="sw" viewBox="0 0 34 12"><line x1="0" y1="6" x2="34" y2="6" stroke="#111" stroke-width="2"/></svg>Trim or cut: solid black</li>
<li><svg class="sw" viewBox="0 0 34 12"><line x1="0" y1="6" x2="34" y2="6" stroke="#d0342c" stroke-width="2" stroke-dasharray="6 4"/></svg>Bleed, 3 mm (0.12 in) past trim</li>
<li><svg class="sw" viewBox="0 0 34 12"><line x1="0" y1="6" x2="34" y2="6" stroke="#1f5fbf" stroke-width="2" stroke-dasharray="8 3 2 3"/></svg>Fold or score</li>
<li><svg class="sw" viewBox="0 0 34 12"><line x1="0" y1="6" x2="34" y2="6" stroke="#2e8b57" stroke-width="2" stroke-dasharray="2 3"/></svg>Safe area: keep text inside</li>
<li><svg class="sw" viewBox="0 0 34 12"><rect width="34" height="12" fill="#fff6cc"/><path d="M0 12L12 0M8 12L20 0M16 12L28 0M24 12L34 2" stroke="#e8b100" stroke-width="1.5"/></svg>Glue area</li>
<li><svg class="sw" viewBox="0 0 34 12"><rect width="34" height="12" fill="#e9dcc4"/></svg>Board under the wrap</li>
</ul>

<h2>Build order</h2>
<ol>
<li>Cut boards (P1, P2, A1) from greyboard. Cut wraps and liners from printed, laminated sheets.</li>
<li>Glue the case wrap, set the four case boards with hinge gaps, turn in and mitre the corners (P1). Sink the flap magnets before turning in.</li>
<li>Build the four-wall tray, tape the corners, sink the mating magnets in the front wall, wrap it (P2).</li>
<li>Glue the tray into the case: base to base board, rear wall to spine.</li>
<li>Deboss the lid mark. Glue in the lid, flap and spine liners (P3). Foil the lid text panel before gluing.</li>
<li>Drop in the base insert (P4). Pack tiles. Fit the accessory tray (P5) with its parts. Fold the tile pouch on top.</li>
<li>Close, fit the belly band (S1), apply the FNSKU label to the shipping carton (S2), pack four to a master carton.</li>
</ol>

<div class="warn"><b>Fit warning, owner decision needed.</b> The approved outside size is 409 × 213 × 75 mm (16.10 × 8.39 × 2.95 in). The fit study treated it as one 3 mm wall. A hinged rigid box is a case plus a tray, and the extra boards take space: the stack below needs about 77.5 mm of height. Width and depth also lose 3 to 6 mm, so the insert margins shrink (side 12.5 to about 11, rear 30 to about 26). Options: raise the box to about 80 mm (3.15 in) tall, or thin the boards (2 mm case, 1.5 mm tray) and the pouch. The drawings keep 75 mm until the owner decides.</div>

<h2>Assumptions to confirm</h2>
<table><tr><th>Item</th><th>Value used</th></tr>
<tr><td>Case and lid board</td><td>${B} mm greyboard</td></tr><tr><td>Tray and sleeve board</td><td>${TB} mm greyboard</td></tr>
<tr><td>Wrap turn-in</td><td>${TURN} mm</td></tr><tr><td>Hinge gap</td><td>${HINGE} mm (2 × board)</td></tr><tr><td>Print bleed</td><td>${BLEED} mm</td></tr>
<tr><td>Magnets</td><td>Ø12 × 2 mm neodymium, two pairs</td></tr><tr><td>Shuffler acrylic</td><td>2.5 mm cast</td></tr></table>

${order.map(id => { const p = byId[id]; return `<section class="part"><h2>${p.id.split('-')[0]} · ${esc(p.title)}</h2><figure><img src="${p.file}" alt="${esc(p.title)} dieline"></figure><ul>${p.notes.map(t => `<li>${esc(t)}</li>`).join('')}</ul><p class="meta">Vector file: <a href="${p.file}">${p.file}</a></p></section>`; }).join('\n')}

<h2>Files to send with these drawings</h2>
<ul><li>Patterns: windowpane.svg, herringbone.svg</li><li>Shuffler and tile key print PDFs</li><li>Otto mark and wordmark vectors</li><li>Kit specification (parts list, colours, Amazon packing rules)</li></ul>
</main></body></html>`);
console.log(parts.length, 'dielines written');
