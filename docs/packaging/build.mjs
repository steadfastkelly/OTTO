// Generates docs/packaging/index.html: the Vignette box anatomy and fit study.
// All drawings are computed from the spec object below, so the numbers and the pictures cannot drift apart.
import fs from 'node:fs';

const tile = { w: 22.225, h: 31.75, t: 14 };
const S = {
  // Tiles stand upright as the box opens: 8 across, 5 deep, as in the owner's reference photo.
  film: 0.1, cols: 8, rows: 5,
  wellW: 181, wellH: 162, wellD: 30,
  sideMargin: 12.5, frontMargin: 15, rearMargin: 30, divider: 16, notchR: 12.5,
  wall: 3, base: 3, foamFloor: 4,
  trayD: 25, trayFloor: 3,
  pouch: { w: 360, h: 195, t: 8 },
  lidGap: 2, lid: 3, flap: 45,
  rod: { len: 152.4, dia: 6, count: 4, channel: 7, rib: 9 }, // drinking-straw thickness, 6 in long
  sleeve: { w: 184, h: 133, t: 5 }, card: { w: 127, h: 177.8 },
  shuffler: { w: 177.8, h: 127, t: 2.5, count: 2 }, // 5 x 7 in, under the sleeve; count and thickness assumed
  dealer: { t: 5 }, die: 16,
};
S.packW = S.cols * tile.w + 2 * S.film;
S.packH = S.rows * tile.h + 2 * S.film;
S.packT = tile.t + 2 * S.film;
S.innerW = 2 * S.wellW + S.divider + 2 * S.sideMargin;
S.innerH = S.wellH + S.frontMargin + S.rearMargin;
S.outerW = S.innerW + 2 * S.wall;
S.outerH = S.innerH + 2 * S.wall;
S.trayW = S.innerW - 2; S.trayH = S.innerH - 2;
S.foamT = S.foamFloor + S.wellD;
S.wallTop = S.base + S.foamT + S.trayD + S.pouch.t + S.lidGap;
S.total = S.wallTop + S.lid;

// Four packs of 40. Spare slots in the suit packs take jokers and blanks, per the owner's note.
const packs = [
  { name: 'Pack 1', where: 'left well, top', parts: [['Craks', 36, 'suit'], ['Jokers', 4, 'joker']] },
  { name: 'Pack 2', where: 'left well, under', parts: [['Bams', 36, 'suit'], ['Blanks', 4, 'blank']] },
  { name: 'Pack 3', where: 'right well, top', parts: [['Winds', 16, 'wind'], ['Dragons', 12, 'dragon'], ['Flowers', 8, 'flower'], ['Jokers', 4, 'joker']] },
  { name: 'Pack 4', where: 'right well, under', parts: [['Dots', 36, 'suit'], ['Blanks', 4, 'blank']] },
];

// Tray wells, tray-local millimetres, origin at the front-left corner.
const rodW = S.rod.len + 4, rodsX = (S.trayW - (2 * rodW + 10)) / 2;
const rodChannels = [0, 1, 2, 3].map(i => ({ x: rodsX + (i % 2) * (rodW + 10), y: 10 + Math.floor(i / 2) * (S.rod.channel + S.rod.rib), w: rodW, h: S.rod.channel, d: 7 }));
const rodsTop = rodChannels.at(-1).y + S.rod.channel;
const zoneY = rodsTop + 10, zoneMid = zoneY + (S.trayH - 10 - zoneY) / 2;
const wells = {
  sleeve: { x: 34, y: zoneMid - 137 / 2, w: 188, h: 137, d: S.sleeve.t + S.shuffler.count * S.shuffler.t + 1 },
  pouch: { x: 246, y: zoneMid - 95 / 2, w: 80, h: 95, d: 22 },
  dealer: { x: 346, y: zoneMid - 34.5 / 2, w: 25, h: 34.5, d: S.dealer.t + 1 },
};

// Every claim in the drawings is asserted before anything is written.
const fail = [];
const check = (ok, msg) => { if (!ok) fail.push(msg); };
check(S.wellW - S.packW >= 2 && S.wellH - S.packH >= 2, 'pack needs 1 mm per side in the well');
check(2 * S.packT + 1 <= S.wellD, 'two packs plus 1 mm headroom must fit the well depth');
check(S.frontMargin >= 12 && S.rearMargin - S.notchR >= 15, 'at least 15 mm of foam behind each finger notch');
check(S.pouch.w <= S.innerW - 10 && S.pouch.h <= S.innerH - 10, 'flat pouch fits inside the walls');
const all = [...rodChannels, ...Object.values(wells)];
all.forEach((a, i) => {
  check(a.x >= 8 && a.y >= 8 && a.x + a.w <= S.trayW - 8 && a.y + a.h <= S.trayH - 8, `well ${i} leaves under 8 mm of tray edge`);
  check(a.d <= S.trayD - S.trayFloor, `well ${i} is deeper than the tray allows`);
  all.slice(i + 1).forEach((b, j) => check(a.x + a.w + 3 <= b.x || b.x + b.w + 3 <= a.x || a.y + a.h + 3 <= b.y || b.y + b.h + 3 <= a.y, `wells ${i} and ${i + 1 + j} are closer than 3 mm`));
});
check(wells.sleeve.w >= S.sleeve.w + 4 && wells.sleeve.h >= S.sleeve.h + 4, 'sleeve clearance');
check(S.sleeve.w >= S.card.h + 5 && S.sleeve.h >= S.card.w + 5, 'sleeve must hold a 5 x 7 inch card');
check(wells.dealer.w >= tile.w + 2 && wells.dealer.h >= tile.h + 2, 'dealer tile clearance');
check(S.die + 4 <= wells.pouch.d, 'dice pouch height');
check(S.shuffler.w <= S.sleeve.w && S.shuffler.h <= S.sleeve.h, 'shufflers must sit inside the sleeve footprint');
packs.forEach(p => check(p.parts.reduce((t, x) => t + x[1], 0) === 40, `${p.name} must hold 40`));
const count = kind => packs.flatMap(p => p.parts).filter(x => x[2] === kind).reduce((t, x) => t + x[1], 0);
check(count('suit') === 108 && count('wind') === 16 && count('dragon') === 12 && count('flower') === 8 && count('joker') === 8 && count('blank') === 8, 'set must be 152 playing tiles plus 8 blanks');
if (fail.length) { console.error(fail.join('\n')); process.exit(1); }

const area = tile.w * tile.h - (4 - Math.PI) * 4; // 2 mm plan corners
const grams = (t, density) => area * t * density / 1000;
const n = (v, d = 1) => Number(v.toFixed(d)).toString();
const inch = mm => (mm / 25.4).toFixed(2);
const dm = (...mm) => `${mm.map(v => n(v, 3)).join(' × ')} mm (${mm.map(inch).join(' × ')} in)`; // prose and tables
const ds = (...mm) => `${mm.map(v => n(v)).join(' × ')} / ${mm.map(inch).join(' × ')}″`; // drawing labels: mm / inches
const wt = g => g >= 1000 ? `${n(g / 1000, 2)} kg (${n(g / 453.592, 1)} lb)` : `${n(g, 0)} g (${n(g / 28.3495, 1)} oz)`;

// ---------- SVG helpers ----------
const C = { ink: '#1a2137', paper: '#fbf6ec', board: '#27304d', foam: '#3b3a40', foamLight: '#55535b', ivory: '#efe2cb', bronze: '#af6b4f', bone: '#e6dccb', line: '#1a2137', mute: '#6b6459', ask: '#9a3b24' };
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const rect = (x, y, w, h, fill, o = {}) => `<rect x="${n(x, 2)}" y="${n(y, 2)}" width="${n(w, 2)}" height="${n(h, 2)}" fill="${fill}" stroke="${o.stroke ?? C.line}" stroke-width="${o.sw ?? 0.8}"${o.rx ? ` rx="${o.rx}"` : ''}${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}${o.op ? ` opacity="${o.op}"` : ''}/>`;
const text = (x, y, s, o = {}) => `<text x="${n(x, 2)}" y="${n(y, 2)}" font-size="${o.size ?? 10}" text-anchor="${o.anchor ?? 'middle'}" fill="${o.fill ?? C.ink}"${o.bold ? ' font-weight="600"' : ''}${o.rot ? ` transform="rotate(${o.rot} ${n(x, 2)} ${n(y, 2)})"` : ''}>${esc(s)}</text>`;
const line = (x1, y1, x2, y2, o = {}) => `<line x1="${n(x1, 2)}" y1="${n(y1, 2)}" x2="${n(x2, 2)}" y2="${n(y2, 2)}" stroke="${o.stroke ?? C.line}" stroke-width="${o.sw ?? 0.7}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}/>`;
const tick = (x, y, vertical) => vertical ? line(x - 3, y, x + 3, y) : line(x, y - 3, x, y + 3);
const dimH = (x1, x2, y, label, o = {}) => line(x1, y, x2, y, { stroke: C.bronze }) + tick(x1, y) + tick(x2, y) + text((x1 + x2) / 2, y + (o.above ? -4 : 11), label, { size: o.size ?? 9.5, fill: o.fill ?? C.ink });
const dimV = (x, y1, y2, label, o = {}) => line(x, y1, x, y2, { stroke: C.bronze }) + tick(x, y1, true) + tick(x, y2, true) + text(x + (o.left ? -5 : 5), (y1 + y2) / 2 + 3, label, { size: o.size ?? 9.5, anchor: o.left ? 'end' : 'start' });
const callout = (num, x, y, tx, ty) => (tx === undefined ? '' : line(x, y, tx, ty, { stroke: C.ink, sw: 0.6 }) + `<circle cx="${n(tx, 2)}" cy="${n(ty, 2)}" r="1.6" fill="${C.ink}"/>`) + `<circle cx="${n(x, 2)}" cy="${n(y, 2)}" r="8.5" fill="${C.paper}" stroke="${C.ink}" stroke-width="1"/>` + text(x, y + 3.6, num, { size: 10, bold: true });
const svg = (w, h, label, body, minWidth = 560) => `<div class="scroll"><svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}" style="min-width:${minWidth}px" font-family="Jost, 'Avenir Next', Futura, sans-serif">${body}</svg></div>`;

const packLayers = (x, y, w, k) => rect(x, y, w, S.packT * k, C.ivory, { sw: 0.5 }) + rect(x, y + S.packT * k / 3, w, S.packT * k / 3, C.board, { sw: 0 }) + rect(x, y + 2 * S.packT * k / 3, w, S.packT * k / 3, '#d9a878', { sw: 0, op: 0.75 });
// Tray contents as seen in a front-to-back cut (rods in front, sleeve behind).
function traySection(tx, top, k) {
  let b = '';
  for (const c of rodChannels.filter((c, i) => i % 2 === 0)) { b += rect(tx + c.y * k, top, c.h * k, c.d * k, C.paper, { sw: 0.5 }); b += `<circle cx="${n(tx + (c.y + c.h / 2) * k, 2)}" cy="${n(top + (c.d - S.rod.dia / 2) * k, 2)}" r="${S.rod.dia / 2 * k}" fill="${C.bone}" stroke="${C.line}" stroke-width="0.6"/>`; }
  const sw = wells.sleeve;
  b += rect(tx + sw.y * k, top, sw.h * k, sw.d * k, C.paper, { sw: 0.5 });
  const stackT = S.shuffler.count * S.shuffler.t;
  b += rect(tx + (sw.y + 2) * k, top + (sw.d - stackT - S.sleeve.t) * k, S.sleeve.h * k, S.sleeve.t * k, C.board, { sw: 0.5 });
  for (let i = 0; i < S.shuffler.count; i++) b += rect(tx + (sw.y + 2 + (S.sleeve.h - S.shuffler.h) / 2) * k, top + (sw.d - stackT + i * S.shuffler.t) * k, S.shuffler.h * k, S.shuffler.t * k, C.bone, { sw: 0.4 });
  return b;
}

// ---------- Figure 1: exploded cross-section, front to back ----------
function exploded() {
  const k = 1.5, ox = 60, W = S.outerH * k, inner = ox + S.wall * k;
  let b = '', y = 34;
  b += rect(ox - 4, y, W + 8, S.lid * k, C.board);
  b += rect(ox - 4 - S.lid * k, y, S.lid * k, S.flap * k, C.board);
  b += rect(ox + W + 4, y, S.lid * k, 46, C.board);
  b += rect(ox - 4 - S.lid * k + 0.8, y + S.flap * k - 20, 2.9, 12, C.bronze, { sw: 0 });
  const lidY = y + 2;
  y += 82;
  const zx = inner + (S.innerH - S.pouch.h) / 2 * k, zw = S.pouch.h * k, zipY = y;
  b += rect(zx, y, zw, S.pouch.t * k, C.board, { rx: 3 }) + rect(zx + 6, y - 2, 14, 3, C.bronze, { sw: 0.4 });
  y += S.pouch.t * k + 24;
  const tx = inner + 1.5, tw = S.trayH * k, trayY = y, th = S.trayD * k;
  b += rect(tx, y, tw, th, C.foam) + traySection(tx, y, k);
  y += th + 26;
  const px = inner + (S.frontMargin + (S.wellH - S.packH) / 2) * k, pw = S.packH * k, packY = y;
  for (let i = 0; i < 2; i++) {
    const py = y + i * (S.packT * k + 3);
    b += packLayers(px, py, pw, k);
    for (let c = 1; c < S.rows; c++) b += line(px + c * pw / S.rows, py, px + c * pw / S.rows, py + S.packT * k, { sw: 0.35 });
    b += rect(px - 1, py - 1, pw + 2, S.packT * k + 2, 'none', { stroke: '#8fa3b8', dash: '3 2', sw: 0.7 });
  }
  y += 2 * S.packT * k + 3 + 24;
  const fw = S.innerH * k, foamY = y, fh = S.foamT * k;
  b += rect(inner, y, fw, fh, C.foam);
  b += rect(inner + S.frontMargin * k, y, S.wellH * k, S.wellD * k, C.paper, { sw: 0.5 });
  b += rect(inner + (S.frontMargin + S.wellH) * k, y, S.notchR * k, S.wellD * k, C.paper, { sw: 0.5, dash: '2 2' });
  y += fh + 24;
  const baseY = y, bh = S.wallTop * k;
  b += `<path d="M${ox} ${y} v${bh} h${W} v${-bh} h${-S.wall * k} v${bh - S.base * k} h${-(W - 2 * S.wall * k)} v${-(bh - S.base * k)} z" fill="${C.board}" stroke="${C.line}" stroke-width="0.8"/>`;
  const H = y + bh + 30, cx = ox + W + 62, sw = wells.sleeve;
  b += callout(1, cx, lidY + 2, ox + W - 30, lidY);
  b += callout(2, cx, lidY + 34, ox + W + 8, lidY + 30);
  b += callout(3, 22, lidY + 50, ox - 6, lidY + 50);
  b += callout(14, cx, zipY + 6, zx + zw - 6, zipY + 6);
  b += callout(4, cx, trayY + th + 4, tx + tw - 6, trayY + th - 6);
  b += callout(5, 22, trayY + 8, tx + (rodChannels[0].y + 3.5) * k, trayY + 6);
  b += callout(6, cx, trayY - 6, tx + (sw.y + sw.h - 8) * k, trayY + 4);
  b += callout(15, cx, trayY + 14, tx + (sw.y + sw.h - 14) * k, trayY + (sw.d - 2.5) * k);
  b += callout(7, cx, packY + S.packT * k, px + pw, packY + S.packT * k / 2);
  b += callout(8, cx, foamY + fh - 6, inner + fw - 8, foamY + fh - 6);
  b += callout(9, cx, foamY + 8, inner + (S.frontMargin + S.wellH + S.notchR / 2) * k, foamY + 14);
  b += callout(10, cx, baseY + bh / 2, ox + W - 2, baseY + bh / 2);
  b += text(ox - 6, H - 8, 'FRONT', { size: 9, fill: C.mute, anchor: 'start' }) + text(ox + W + 6, H - 8, 'REAR / HINGE', { size: 9, fill: C.mute, anchor: 'end' });
  return svg(cx + 24, H, 'Exploded cross-section of the Vignette box from front to back: lid, flat zip pouch, accessory tray, two wrapped tile packs, foam insert and rigid base', b, 520);
}

// ---------- Figure 2: assembled depth stack ----------
function stack() {
  const k = 2, ox = 46, top = 26, W = S.outerH * k;
  const yOf = mm => top + (S.total - mm) * k; // mm measured up from the table
  let b = '';
  b += rect(ox, yOf(S.wallTop), W, S.wallTop * k, C.board);
  b += rect(ox + S.wall * k, yOf(S.wallTop), W - 2 * S.wall * k, (S.wallTop - S.base) * k, C.paper, { sw: 0.5 });
  b += rect(ox - 2, yOf(S.total), W + 4, S.lid * k, C.board);
  b += rect(ox - 2 - S.lid * k, yOf(S.total), S.lid * k, S.flap * k, C.board);
  const fx = ox + S.wall * k, f0 = S.base, w0 = f0 + S.foamFloor, t0 = f0 + S.foamT, z0 = t0 + S.trayD;
  b += rect(fx, yOf(t0), S.innerH * k, S.foamT * k, C.foam);
  const wx = fx + S.frontMargin * k;
  b += rect(wx, yOf(w0 + S.wellD), S.wellH * k, S.wellD * k, C.paper, { sw: 0.5 });
  for (let i = 0; i < 2; i++) b += packLayers(wx + (S.wellH - S.packH) / 2 * k, yOf(w0 + (i + 1) * S.packT), S.packH * k, k);
  b += rect(fx + 2, yOf(z0), S.trayH * k, S.trayD * k, C.foamLight) + traySection(fx + 2, yOf(z0), k);
  b += rect(fx + (S.innerH - S.pouch.h) / 2 * k, yOf(z0 + S.pouch.t), S.pouch.h * k, S.pouch.t * k, C.board, { rx: 4 });
  const lx = ox + W + 16;
  const steps = [[0, S.base, `${ds(S.base)} base board`], [S.base, w0, `${ds(S.foamFloor)} foam floor`], [w0, t0, `${ds(S.wellD)} tile well, two packs`], [t0, z0, `${ds(S.trayD)} accessory tray`], [z0, z0 + S.pouch.t, `${ds(S.pouch.t)} flat zip pouch`], [z0 + S.pouch.t, S.wallTop, `${ds(S.lidGap)} lid clearance`], [S.wallTop, S.total, `${ds(S.lid)} lid board`]];
  steps.forEach(([a, c, label], i) => { const ya = yOf(a), yc = yOf(c); b += line(lx, ya, lx, yc, { stroke: C.bronze, sw: 1.4 }) + tick(lx, ya, true) + tick(lx, yc, true); const ly = top + 6 + (steps.length - 1 - i) * 24; b += line(lx + 3, (ya + yc) / 2, lx + 18, ly - 3, { sw: 0.4, stroke: C.mute }) + text(lx + 21, ly, label, { anchor: 'start', size: 11.5 }); });
  b += dimV(ox - 14, yOf(S.total), yOf(0), `${S.total}`, { left: true, size: 11.5 });
  b += dimH(ox, ox + W, yOf(0) + 16, `${ds(S.outerH)} front to back, ${ds(S.total)} tall`, { size: 11.5 });
  return svg(lx + 232, yOf(0) + 38, `Assembled cross-section. The stack is ${S.total} millimetres tall`, b, 600);
}

// ---------- Figure 3: tile layer plan ----------
function tilePlan() {
  const k = 1.1, ox = 84, oy = 44;
  let b = rect(ox, oy, S.outerW * k, S.outerH * k, C.board);
  const fx = ox + S.wall * k, fy = oy + S.wall * k;
  b += rect(fx, fy, S.innerW * k, S.innerH * k, C.foam);
  const labels = [['Top: Craks + 4 jokers', 'Under: Bams + 4 blanks'], ['Top: winds, dragons, flowers, jokers', 'Under: Dots + 4 blanks']];
  for (let wI = 0; wI < 2; wI++) {
    const wx = fx + (S.sideMargin + wI * (S.wellW + S.divider)) * k, wy = fy + S.rearMargin * k;
    for (const ny of [wy]) b += `<circle cx="${n(wx + S.wellW * k / 2, 2)}" cy="${n(ny, 2)}" r="${S.notchR * k}" fill="${C.paper}" stroke="${C.line}" stroke-width="0.6"/>`;
    b += rect(wx, wy, S.wellW * k, S.wellH * k, C.paper, { sw: 0.6 });
    const px = wx + (S.wellW - S.packW) / 2 * k, py = wy + (S.wellH - S.packH) / 2 * k;
    for (let r = 0; r < S.rows; r++) for (let c = 0; c < S.cols; c++) {
      const tx = px + (S.film + c * tile.w) * k, ty = py + (S.film + r * tile.h) * k;
      b += rect(tx, ty, tile.w * k, tile.h * k, C.ivory, { sw: 0.35, rx: 1.8 });
      // A small mark at the top of each face shows which way is up.
      b += rect(tx + tile.w * k / 2 - 3, ty + 4.5, 6, 1.4, C.bronze, { sw: 0 });
    }
    b += rect(px, py, S.packW * k, S.packH * k, 'none', { stroke: '#8fa3b8', dash: '3 2', sw: 0.8 });
    const mx = wx + S.wellW * k / 2, my = wy + S.wellH * k / 2;
    b += rect(mx - 88, my - 19, 176, 38, C.paper, { rx: 6, sw: 0.6 }) + text(mx, my - 3, labels[wI][0], { size: 9.5, bold: true }) + text(mx, my + 11, labels[wI][1], { size: 9.5, fill: C.mute });
  }
  const bx = ox + S.outerW * k, by = oy + S.outerH * k, wx0 = fx + S.sideMargin * k, wy0 = fy + S.rearMargin * k;
  b += dimH(ox, bx, by + 16, `${ds(S.outerW)} outside`);
  b += dimV(bx + 12, oy, by, ds(S.outerH));
  b += dimH(wx0, wx0 + S.wellW * k, oy - 10, `${ds(S.wellW)} well`, { above: true });
  b += dimH(wx0 + S.wellW * k, wx0 + (S.wellW + S.divider) * k, oy - 24, ds(S.divider), { above: true });
  b += dimV(ox - 12, wy0, wy0 + S.wellH * k, ds(S.wellH), { left: true });
  b += dimV(ox - 12, fy, wy0, ds(S.rearMargin), { left: true });
  b += dimV(ox - 12, wy0 + S.wellH * k, fy + S.innerH * k, ds(S.frontMargin), { left: true });
  b += callout(8, fx + (S.sideMargin + S.wellW + S.divider / 2) * k, fy + 14);
  b += callout(9, wx0 + S.wellW * k / 2 + 34, fy + 12, wx0 + S.wellW * k / 2 + 8, wy0 - 6);
  b += text(ox, by + 34, 'FRONT (magnetic flap, where you stand)', { size: 9, fill: C.mute, anchor: 'start' }) + text(ox, oy - 30, 'REAR (hinge)', { size: 9, fill: C.mute, anchor: 'start' });
  return svg(bx + 92, by + 42, 'Plan of the tile layer: two foam wells, each holding two wrapped packs of forty upright tiles laid eight across and five deep', b);
}

// ---------- Figure 4: what is in each pack ----------
function manifest() {
  const fill = { suit: C.ivory, joker: C.bronze, blank: '#ffffff', wind: '#cfd6e4', dragon: '#b9cdbb', flower: '#ecd3c2' };
  const k = 7.6, x0 = 14; let b = '';
  packs.forEach((p, i) => {
    const y = 20 + i * 44; let x = x0;
    b += text(x0, y - 5, `${p.name}, ${p.where}`, { size: 10, bold: true, anchor: 'start' });
    for (const [name, qty, kind] of p.parts) {
      b += rect(x, y, qty * k, 18, fill[kind], { sw: 0.6, dash: kind === 'blank' ? '2 2' : undefined });
      b += text(x + qty * k / 2, y + 12.5, qty >= 8 ? `${name} ${qty}` : `${qty}`, { size: 9.5, fill: kind === 'joker' ? C.paper : C.ink });
      if (qty < 8) b += text(x + qty * k + 5, y + 12.5, name.toLowerCase(), { size: 9.5, anchor: 'start', fill: C.mute });
      x += qty * k;
    }
  });
  return svg(x0 + 40 * k + 56, 196, 'Contents of the four packs of forty: 152 playing tiles and 8 blanks', b, 430);
}

// ---------- Figure 5: accessory tray plan ----------
function trayPlan() {
  const k = 1.1, ox = 44, oy = 30, th = S.trayH * k;
  const X = mm => ox + mm * k, Y = mm => oy + th - mm * k; // tray y runs front (bottom) to rear (top)
  const box = (w, fill, o) => rect(X(w.x), Y(w.y + w.h), w.w * k, w.h * k, fill, o);
  let b = rect(ox, oy, S.trayW * k, th, C.foamLight) + '<!--notches-->';
  rodChannels.forEach(c => { b += box(c, C.foam, { sw: 0.5 }); b += rect(X(c.x + 2), Y(c.y + c.h - 0.5), S.rod.len * k, S.rod.dia * k, C.bone, { sw: 0.5, rx: S.rod.dia * k / 2 }); });
  const sw = wells.sleeve; b += box(sw, C.foam, { sw: 0.5 });
  b += rect(X(sw.x + 2), Y(sw.y + 2 + S.sleeve.h), S.sleeve.w * k, S.sleeve.h * k, C.board, { sw: 0.5, rx: 1 });
  b += rect(X(sw.x + 2 + (S.sleeve.w - S.card.h) / 2), Y(sw.y + 2 + (S.sleeve.h + S.card.w) / 2), S.card.h * k, S.card.w * k, 'none', { stroke: C.bone, dash: '3 2', sw: 0.6 });
  b += `<circle cx="${n(X(sw.x + 2 + S.sleeve.w / 2), 2)}" cy="${n(Y(sw.y + 2 + S.sleeve.h / 2), 2)}" r="13" fill="none" stroke="#3a4567" stroke-width="1.4"/>`;
  const notch = (w, r) => `<circle cx="${n(X(w.x + w.w / 2), 2)}" cy="${n(Y(w.y + w.h), 2)}" r="${r}" fill="${C.foam}" stroke="${C.line}" stroke-width="0.5"/>`;
  b = b.replace('<!--notches-->', notch(sw, 9) + notch(wells.dealer, 6) + rodChannels.map(c => notch(c, 5)).join(''));
  const pw = wells.pouch; b += box(pw, C.foam, { sw: 0.5 });
  b += rect(X(pw.x + 7), Y(pw.y + pw.h - 8), (pw.w - 14) * k, (pw.h - 16) * k, C.board, { sw: 0.5, rx: 9 });
  for (const dx of [-11, 11]) b += rect(X(pw.x + pw.w / 2 + dx - S.die / 2), Y(pw.y + pw.h / 2 + S.die / 2), S.die * k, S.die * k, '#141a2c', { stroke: C.bronze, dash: '2 2', sw: 0.6, rx: 2 });
  const dw = wells.dealer; b += box(dw, C.foam, { sw: 0.5 });
  b += rect(X(dw.x + (dw.w - tile.w) / 2), Y(dw.y + (dw.h + tile.h) / 2), tile.w * k, tile.h * k, C.bronze, { sw: 0.5, rx: 2 });
  for (const sx of [0, S.trayW]) b += rect(X(sx) - (sx ? 0 : 9), Y(S.trayH / 2 + 12), 9, 24 * k, C.bronze, { sw: 0.5, rx: 2 });
  const bx = X(S.trayW), by = oy + th, r0 = rodChannels[3];
  b += dimH(ox, bx, by + 16, `${ds(S.trayW)} tray`);
  b += dimV(bx + 16, oy, by, ds(S.trayH));
  b += dimH(X(sw.x), X(sw.x + sw.w), oy - 8, `${ds(sw.w, sw.h)} sleeve well`, { above: true });
  b += dimH(X(pw.x), X(pw.x + pw.w), oy - 8, ds(pw.w, pw.h), { above: true });
  b += dimH(X(r0.x + 2), X(r0.x + 2 + S.rod.len), Y(rodsTop) - 9, `${ds(S.rod.len)} rod`, { above: true, fill: C.paper });
  b += callout(6, X(sw.x + 26), Y(sw.y + sw.h - 22));
  b += callout(11, X(pw.x + pw.w / 2), Y(pw.y + pw.h + 1) - 12, X(pw.x + pw.w / 2), Y(pw.y + pw.h - 14));
  b += callout(12, X(dw.x + dw.w / 2), Y(dw.y + dw.h) - 16, X(dw.x + dw.w / 2), Y(dw.y + dw.h - 8));
  b += callout(5, ox - 22, Y(rodsTop - 3), X(rodChannels[2].x + 8), Y(rodsTop - 3.5));
  b += callout(13, ox - 22, Y(S.trayH / 2 + 26), ox - 5, Y(S.trayH / 2));
  b += text(ox, by + 34, 'FRONT', { size: 9, fill: C.mute, anchor: 'start' });
  return svg(bx + 96, by + 42, 'Plan of the accessory tray: guide sleeve, dice pouch, dealer tile and four six-inch rods in their own wells', b);
}

// ---------- Open-question diagrams ----------
const mini = (w, h, label, body) => svg(w, h, label, body, 430);
function qDesigns() {
  let b = ''; const tw = 15, th = 21.4;
  [['Joker designs in your archive: 10', 10, 0], ['Flower designs in your archive: 16 (8 solid, 8 stroke)', 16, 1]].forEach(([label, qty, row]) => {
    const y = 20 + row * 62;
    b += text(14, y - 6, label, { size: 10, bold: true, anchor: 'start' });
    for (let i = 0; i < qty; i++) b += rect(14 + i * (tw + 4), y, tw, th, C.ivory, { rx: 2, sw: 0.5, dash: i >= 8 ? '2 2' : undefined });
    b += line(14, y + th + 6, 14 + 8 * (tw + 4) - 4, y + th + 6, { stroke: C.ask, sw: 1.2 }) + text(14, y + th + 18, 'the set has room for 8', { size: 9.5, anchor: 'start', fill: C.ask });
  });
  return mini(340, 138, 'The archive holds 10 joker and 16 flower designs, and the set uses 8 of each', b);
}
function qPouch() {
  const k = 0.72, ox = 16, oy = 12; let b = '';
  b += rect(ox, oy, S.innerW * k, S.innerH * k, 'none', { dash: '3 2', sw: 0.6 });
  const px = ox + (S.innerW - S.pouch.w) / 2 * k, py = oy + (S.innerH - S.pouch.h) / 2 * k;
  b += rect(px, py, S.pouch.w * k, S.pouch.h * k, C.board, { rx: 6 });
  b += line(px + 10, py + 9, px + S.pouch.w * k - 10, py + 9, { stroke: C.bronze, sw: 1.6 }) + rect(px + S.pouch.w * k - 22, py + 5, 12, 8, C.bronze, { sw: 0, rx: 1.5 });
  b += `<circle cx="${n(px + S.pouch.w * k / 2, 2)}" cy="${n(py + S.pouch.h * k / 2 + 6, 2)}" r="15" fill="none" stroke="#3a4567" stroke-width="1.6"/>`;
  b += dimH(px, px + S.pouch.w * k, oy + S.innerH * k + 12, `${ds(S.pouch.w, S.pouch.h)} flat`);
  return mini(ox * 2 + S.innerW * k, oy + S.innerH * k + 30, 'Flat zip pouch lying on the tray inside the box walls', b);
}

// ---------- Page ----------
const parts = [
  [1, 'Lid', `${dm(S.lid)} rigid board, navy soft-touch wrap. Otto mark blind-debossed outside. “One Table. Three Others.” printed inside.`],
  [2, 'Spine and hinge', `Wrapped board hinge on the long rear edge, as in your reference. Spine height ${dm(S.wallTop)}.`],
  [3, 'Magnetic flap', `${dm(S.flap)} front flap with two concealed magnets that meet steel plates in the front wall. Flap height is my proposal.`],
  [14, 'Zip tile pouch', `Navy leather-look pouch, ${dm(S.pouch.w, S.pouch.h)}, packed flat on the tray at ${dm(S.pouch.t)}. Blind Otto mark.`],
  [4, 'Accessory tray', `${dm(S.trayW, S.trayH, S.trayD)}. Charcoal foam with a flocked face on a ${dm(S.trayFloor)} board. Rests on the foam rim and divider, never on tile faces.`],
  [5, 'Four rods', `Bone silicone, ${dm(S.rod.len)} long and ${dm(S.rod.dia)} across, the thickness of a regular drinking straw. For nudging tiles across a mat. Each has its own channel.`],
  [6, 'Guide sleeve', `${dm(S.sleeve.w, S.sleeve.h, S.sleeve.t)} navy sleeve with a blind-embossed mark. Holds four 5 × 7 in cards. Sits on top of the shufflers.`],
  [15, 'Tile shufflers', `${S.shuffler.count} branded Otto shufflers, each ${dm(S.shuffler.w, S.shuffler.h, S.shuffler.t)}, stacked under the sleeve in the same well. That well is now ${dm(wells.sleeve.d)} deep. Count, thickness and material are my assumptions.`],
  [7, 'Tile packs', `Four shrink-wrapped packs of 40. Each ${dm(S.packW, S.packH, S.packT)}: tiles touching, upright, 8 across and 5 deep.`],
  [8, 'Foam insert', `${dm(S.innerW, S.innerH, S.foamT)} charcoal foam. Two wells of ${dm(S.wellW, S.wellH, S.wellD)}, a ${dm(S.divider)} divider and a ${dm(S.foamFloor)} floor under the tiles.`],
  [9, 'Finger notches', `${dm(2 * S.notchR)} across, full depth, on the rear edge of each tile well only, as in your reference. ${dm(S.rearMargin - S.notchR)} of foam left behind each. The sleeve, dealer tile and rods get a smaller rear notch.`],
  [10, 'Rigid base', `${dm(S.outerW, S.outerH)} outside, ${dm(S.wall)} walls and floor, ${dm(S.wallTop)} wall height.`],
  [11, 'Dice pouch', `Navy pouch in a ${dm(wells.pouch.w, wells.pouch.h, wells.pouch.d)} well. Two ${dm(S.die)} navy dice with bronze-filled pips.`],
  [12, 'Dealer tile', `Bronze-finished stainless steel, ${dm(tile.w, tile.h, S.dealer.t)}, about ${wt(grams(S.dealer.t, 7.9))}. A tile-shaped coin. Otto mark engraved on one face, “Dealer” on the other.`],
  [13, 'Lift tabs', 'Fabric pull tabs on both short ends of the tray, so it lifts level.'],
];
const decisions = [
  ['Above the tiles', 'Both', `Tray, with the zip pouch flat on top. Box is ${dm(S.total)} tall.`],
  ['Rods', 'About 6 in long, regular straw thickness', `${dm(S.rod.len)} long, ${dm(S.rod.dia)} across. Two pairs along the front of the tray.`],
  ['Finger notches', 'Rear only, on anything snug', `One notch behind each tile well, the sleeve, the dealer tile and each rod. The front foam margin drops to ${dm(S.frontMargin)}.`],
  ['Dealer tile', '5 mm, a tile-shaped coin', `About ${wt(grams(S.dealer.t, 7.9))}.`],
  ['Spare slots', 'Jokers, flowers or blanks', 'Four jokers join the Craks. Blanks fill the Bams and Dots packs.'],
  ['Tile direction', 'Upright as the box opens', `8 across, 5 deep. The box is ${dm(S.outerW, S.outerH)}.`],
  ['Dice', '16 mm', `Drawn at ${dm(S.die)}.`],
  ['Shufflers', 'Branded, 5 × 7 in, under the sleeve', `Stacked beneath the sleeve. The box did not grow: the sleeve well is deeper, at ${dm(wells.sleeve.d)}.`],
  ['Outside', 'Navy', 'Navy soft-touch, blind mark.'],
  ['Inside the lid', 'One table, three others', 'Set as “One Table. Three Others.” to match your footer line.'],
];
function qShuffler() {
  const k = 1.7, x = 30; let b = '', y = 16;
  b += rect(x, y, S.sleeve.w * k, S.sleeve.t * k, C.board, { sw: 0.5 }) + text(x + S.sleeve.w * k / 2, y + 6.5, 'sleeve with four guides', { size: 8.5, fill: C.paper });
  y += S.sleeve.t * k + 3;
  for (let i = 0; i < S.shuffler.count; i++) { b += rect(x + (S.sleeve.w - S.shuffler.w) / 2 * k, y, S.shuffler.w * k, S.shuffler.t * k, C.bone, { sw: 0.5 }); y += S.shuffler.t * k + 3; }
  b += text(x + S.sleeve.w * k / 2, y + 12, `${S.shuffler.count} shufflers, ${ds(S.shuffler.t)} each: how many, how thick, what material?`, { size: 10, fill: C.ask });
  return mini(x * 2 + S.sleeve.w * k, y + 22, 'Side view of the sleeve resting on two shufflers', b);
}
const questions = [
  ['How many shufflers, and what are they made of?', qShuffler(), `I've drawn ${S.shuffler.count} at ${dm(S.shuffler.t)} each, which is what the earlier brief proposed. The tray has room for a stack up to ${dm(S.trayD - S.trayFloor - S.sleeve.t - 1)} under the sleeve before the box has to grow. Tell me the count, the thickness and the material (acrylic, wood, silicone).`],
  ['Which 8 jokers and which 8 flowers?', qDesigns(), 'Your approved artwork has more designs than the set has slots. I need your pick of 8 jokers from 10, and solid or stroke flowers, before the renders show faces. Until then I’ll show Joker 1 to 8 and the solid flowers.'],
  ['Is the pouch meant to carry all 160 tiles?', qPouch(), `I've sized it at ${dm(S.pouch.w, S.pouch.h)} so it lies flat inside the walls. With a gusset that carries the full set. If it's only for accessories, it can be much smaller.`],
];
const figure = (title, body, cap) => `<figure><h3>${title}</h3>${body}<figcaption>${cap}</figcaption></figure>`;
const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Vignette Box Anatomy</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;1,500&family=Jost:wght@400;500;600&display=swap" rel="stylesheet">
<style>
/* Layout: one reading column on warm paper, drawings scroll sideways inside their own frame. Single theme by choice, to match Otto's ivory, navy and bronze. */
:root{color-scheme:light;--paper:#f5eddf;--sheet:#fbf6ec;--ink:#1a2137;--mute:#6b6459;--bronze:#694131;--ask:#9a3b24;--rule:#d9cbb4;--display:'Cormorant Garamond',Georgia,serif;--body:Jost,'Avenir Next',Futura,sans-serif}
*{box-sizing:border-box}
body{margin:0;background:var(--paper);color:var(--ink);font:400 16px/1.55 var(--body)}
main{max-width:760px;margin:0 auto;padding:28px 18px 64px;display:flex;flex-direction:column;gap:40px}
h1,h2,h3{text-wrap:balance;margin:0}
h1{font:500 40px/1.05 var(--display)}
h2{font:500 28px/1.15 var(--display)}
h3{font:600 15px/1.3 var(--body)}
p{margin:0;max-width:65ch}
.eyebrow{font:500 12px/1 var(--body);letter-spacing:.14em;text-transform:uppercase;color:var(--bronze)}
header,section{display:flex;flex-direction:column;gap:14px}
.facts{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:1px;background:var(--rule);border:1px solid var(--rule)}
.facts div{background:var(--sheet);padding:12px 14px;display:flex;flex-direction:column;gap:2px}
.facts b{font:500 26px/1.1 var(--display);font-variant-numeric:tabular-nums}
.facts span{font-size:13px;color:var(--mute)}
figure{margin:0;display:flex;flex-direction:column;gap:10px}
.scroll{overflow-x:auto;background:var(--sheet);border:1px solid var(--rule);padding:10px}
.scroll svg{display:block;width:100%;height:auto}
figcaption{font-size:14px;color:var(--mute);max-width:65ch}
.q{display:flex;flex-direction:column;gap:10px;padding:16px 0;border-top:1px solid var(--rule)}
.q h3{display:flex;gap:10px;align-items:baseline;font-size:17px}
.q h3 i{font:500 12px/1 var(--body);font-style:normal;letter-spacing:.1em;color:var(--ask)}
ol.parts{list-style:none;margin:0;padding:0;display:flex;flex-direction:column}
ol.parts li{display:grid;grid-template-columns:30px 1fr;gap:10px;padding:10px 0;border-top:1px solid var(--rule)}
ol.parts .num{width:26px;height:26px;border:1px solid var(--ink);border-radius:50%;display:grid;place-items:center;font:600 13px/1 var(--body)}
ol.parts b{font-weight:600}
table{border-collapse:collapse;width:100%;font-size:14px;font-variant-numeric:tabular-nums}
th,td{text-align:left;padding:8px 10px 8px 0;border-top:1px solid var(--rule);vertical-align:top}
th{font-weight:600}
.tag{display:inline-block;font:500 11px/1 var(--body);letter-spacing:.06em;text-transform:uppercase;padding:4px 6px;border:1px solid currentColor;white-space:nowrap}
.tag.you{color:#163224}.tag.mine{color:var(--bronze)}.tag.open{color:var(--ask)}
.tablewrap{overflow-x:auto}
</style>
</head>
<body>
<main>
<header>
<span class="eyebrow">Otto Mahjong / Vignette / packaging fit study / revision 4</span>
<h1>Vignette box anatomy</h1>
<p>Every part of the presentation box, drawn to scale from the tile outward, with your comments applied. Every size is given in millimetres and inches; on the drawings the two are split by a slash. The tile size is yours and fixed. Sizes built around it are my proposal until a supplier samples them.</p>
<div class="facts">
<div><b>${[S.outerW, S.outerH, S.total].map(inch).join(' × ')}</b><span>box outside, inches (${S.outerW} × ${S.outerH} × ${S.total} mm)</span></div>
<div><b>160</b><span>tiles, 4 packs of 40, upright</span></div>
<div><b>${n(grams(14, 1.18) * 160 / 453.592, 1)} lb</b><span>tiles alone (${n(grams(14, 1.18) * 160 / 1000, 2)} kg), cast acrylic</span></div>
<div><b>3</b><span>questions left for you</span></div>
</div>
</header>

<section>
<span class="eyebrow">Your comments</span>
<h2>What you decided, and what it changed</h2>
<div class="tablewrap"><table>
<tr><th>Topic</th><th>You said</th><th>In the drawings now</th></tr>
${decisions.map(([a, b, c]) => `<tr><td>${a}</td><td>${b}</td><td>${c}</td></tr>`).join('\n')}
</table></div>
<p>You asked for the tiles rotated 45 degrees. I've turned them 90, which is what stands them upright like your reference. At 45 they would sit as diamonds and couldn't be shrink-wrapped as a block.</p>
</section>

<section>
<span class="eyebrow">Still open</span>
<h2>Three things I need from you</h2>
${questions.map(([title, pic, body], i) => `<div class="q"><h3><i>Q${i + 1}</i>${title}</h3>${pic}<p>${body}</p></div>`).join('\n')}
</section>

<section>
<span class="eyebrow">Layer one</span>
<h2>160 tiles in foam</h2>
${figure('Tile layer, seen from above', tilePlan(), 'This follows your reference photo: two wells side by side, hinge at the back, every tile upright to the person opening the box. The bronze dash marks the top of each face. The dashed line is the shrink film. Labels read millimetres / inches.')}
${figure('What is in each pack', manifest(), 'A playing set is 152 tiles. The 8 spare slots take blanks, and four of the jokers ride with the Craks so every pack is exactly 40.')}
</section>

<section>
<span class="eyebrow">The whole box</span>
<h2>Fifteen parts, top to bottom</h2>
${figure('Exploded cross-section, front to back', exploded(), 'The box pulled apart in the order you would unpack it. Numbers match the list below. The dashed outlines are shrink film and the rear finger notch.')}
<ol class="parts">${parts.map(([num, name, body]) => `<li><span class="num">${num}</span><span><b>${name}.</b> ${body}</span></li>`).join('')}</ol>
</section>

<section>
<span class="eyebrow">Height</span>
<h2>How ${inch(S.total)} inches adds up</h2>
${figure('Assembled cross-section', stack(), `Two packs stack to ${dm(2 * S.packT)} in a ${dm(S.wellD)} well, which leaves ${dm(S.wellD - 2 * S.packT)} so the tray never presses on a tile face. Labels read millimetres / inches.`)}
</section>

<section>
<span class="eyebrow">Layer two</span>
<h2>The accessory tray</h2>
${figure('Accessory tray, seen from above', trayPlan(), 'Each piece has its own well with at least 8 mm (0.31 in) of foam to the tray edge and 3 mm (0.12 in) between wells. The dashed outline on the sleeve is one 5 × 7 in guide card. Snug pieces get a finger notch on their rear edge only. The zip pouch lies flat over all of this.')}
</section>

<section>
<span class="eyebrow">Specification</span>
<h2>Every dimension, and who decided it</h2>
<div class="tablewrap"><table>
<tr><th>Part</th><th>Millimetres</th><th>Inches</th><th>Finish</th><th>Source</th></tr>
<tr><td>Tile</td><td>${tile.w} × ${tile.h} × ${tile.t}</td><td>${[tile.w, tile.h, tile.t].map(inch).join(' × ')}</td><td>Three acrylic layers</td><td><span class="tag you">Yours</span></td></tr>
<tr><td>Tile pack, × 4</td><td>${n(S.packW)} × ${n(S.packH)} × ${n(S.packT)}</td><td>${[S.packW, S.packH, S.packT].map(inch).join(' × ')}</td><td>Upright, 8 × 5, clear film assumed</td><td><span class="tag you">Yours</span></td></tr>
<tr><td>Pack contents</td><td>4 × 40 tiles</td><td></td><td>See the pack chart</td><td><span class="tag open">Q2</span></td></tr>
<tr><td>Foam well, × 2</td><td>${S.wellW} × ${S.wellH} × ${S.wellD}</td><td>${[S.wellW, S.wellH, S.wellD].map(inch).join(' × ')}</td><td>Charcoal foam, flocked</td><td><span class="tag mine">Proposed</span></td></tr>
<tr><td>Foam insert</td><td>${S.innerW} × ${S.innerH} × ${S.foamT}</td><td>${[S.innerW, S.innerH, S.foamT].map(inch).join(' × ')}</td><td>Floor ${dm(S.foamFloor)}, divider ${dm(S.divider)}</td><td><span class="tag mine">Proposed</span></td></tr>
<tr><td>Box outside</td><td>${S.outerW} × ${S.outerH} × ${S.total}</td><td>${[S.outerW, S.outerH, S.total].map(inch).join(' × ')}</td><td>Navy soft-touch, blind mark</td><td><span class="tag you">Yours</span></td></tr>
<tr><td>Lid interior</td><td></td><td></td><td>“One Table. Three Others.”</td><td><span class="tag you">Yours</span></td></tr>
<tr><td>Zip tile pouch</td><td>${S.pouch.w} × ${S.pouch.h} × ${S.pouch.t} flat</td><td>${[S.pouch.w, S.pouch.h, S.pouch.t].map(inch).join(' × ')}</td><td>Navy leather-look, blind mark</td><td><span class="tag open">Q3</span></td></tr>
<tr><td>Accessory tray</td><td>${S.trayW} × ${S.trayH} × ${S.trayD}</td><td>${[S.trayW, S.trayH, S.trayD].map(inch).join(' × ')}</td><td>Foam on board, two lift tabs</td><td><span class="tag mine">Proposed</span></td></tr>
<tr><td>Guide sleeve</td><td>${S.sleeve.w} × ${S.sleeve.h} × ${S.sleeve.t}</td><td>${[S.sleeve.w, S.sleeve.h, S.sleeve.t].map(inch).join(' × ')}</td><td>Navy, blind-embossed mark</td><td><span class="tag you">Yours</span></td></tr>
<tr><td>Guide cards, × 4</td><td>${S.card.w} × ${S.card.h}</td><td>${[S.card.w, S.card.h].map(inch).join(' × ')}</td><td>5 × 7 in</td><td><span class="tag you">Yours</span></td></tr>
<tr><td>Tile shufflers, × ${S.shuffler.count}</td><td>${S.shuffler.w} × ${S.shuffler.h} × ${S.shuffler.t}</td><td>${[S.shuffler.w, S.shuffler.h, S.shuffler.t].map(inch).join(' × ')}</td><td>Branded Otto, under the sleeve</td><td><span class="tag open">Q1</span></td></tr>
<tr><td>Rods, × 4</td><td>${S.rod.len} long, ${S.rod.dia} across</td><td>${inch(S.rod.len)} long, ${inch(S.rod.dia)} across</td><td>Bone silicone, straw thickness</td><td><span class="tag you">Yours</span></td></tr>
<tr><td>Dice, × 2</td><td>${S.die} cube</td><td>${inch(S.die)} cube</td><td>Navy, bronze-filled pips</td><td><span class="tag you">Yours</span></td></tr>
<tr><td>Dealer tile</td><td>${tile.w} × ${tile.h} × ${S.dealer.t}</td><td>${[tile.w, tile.h, S.dealer.t].map(inch).join(' × ')}</td><td>Bronze-finished stainless, engraved both faces</td><td><span class="tag you">Yours</span></td></tr>
</table></div>
<p>Weights assume cast acrylic at 1.18 g/cm³ and stainless steel at 7.9 g/cm³. Film thickness, foam grade, magnet strength and board caliper are placeholders for a packaging supplier to confirm.</p>
</section>
</main>
</body>
</html>
`;
fs.writeFileSync(new URL('./index.html', import.meta.url), html);
console.log(`fit checks passed; box ${S.outerW} x ${S.outerH} x ${S.total} mm; wrote index.html (${html.length} bytes)`);
