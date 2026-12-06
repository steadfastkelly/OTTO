// Generates docs/packaging/index.html: the Vignette box anatomy and fit study.
// All drawings are computed from the spec object below, so the numbers and the pictures cannot drift apart.
import fs from 'node:fs';

const tile = { w: 22.225, h: 31.75, t: 14 };
const S = {
  film: 0.1, cols: 5, rows: 8,
  wellW: 162, wellH: 181, wellD: 30,
  sideMargin: 12.5, endMargin: 30, divider: 16, notchR: 12.5,
  wall: 3, base: 3, foamFloor: 4,
  trayW: 363, trayH: 239, trayD: 25, trayFloor: 3,
  lidGap: 2, lid: 3, flap: 45,
  rod: { len: 340, dia: 12, count: 4, channel: 13, rib: 3 },
  sleeve: { w: 184, h: 133, t: 5 }, card: { w: 127, h: 177.8 },
  dealer: { t: 8 }, die: 16,
};
S.packW = S.cols * tile.h + 2 * S.film;
S.packH = S.rows * tile.w + 2 * S.film;
S.packT = tile.t + 2 * S.film;
S.innerW = 2 * S.wellW + S.divider + 2 * S.sideMargin;
S.innerH = S.wellH + 2 * S.endMargin;
S.outerW = S.innerW + 2 * S.wall;
S.outerH = S.innerH + 2 * S.wall;
S.foamT = S.foamFloor + S.wellD;
S.wallTop = S.base + S.foamT + S.trayD + S.lidGap;
S.total = S.wallTop + S.lid;

// Tray wells, tray-local millimetres, origin at the front-left corner.
const rodsX = (S.trayW - (S.rod.len + 4)) / 2;
const rodChannels = Array.from({ length: S.rod.count }, (_, i) => ({ x: rodsX, y: 10 + i * (S.rod.channel + S.rod.rib), w: S.rod.len + 4, h: S.rod.channel, d: 13 }));
const rodsTop = rodChannels.at(-1).y + S.rod.channel;
const zoneY = rodsTop + 10, zoneH = S.trayH - 10 - zoneY, zoneMid = zoneY + zoneH / 2;
const wells = {
  sleeve: { x: 10, y: zoneMid - 137 / 2, w: 188, h: 137, d: 6 },
  pouch: { x: 216, y: zoneMid - 95 / 2, w: 80, h: 95, d: 22 },
  dealer: { x: 316, y: zoneMid - 34.5 / 2, w: 25, h: 34.5, d: S.dealer.t + 1 },
};

// Loop-one check: every claim in the drawings is asserted before anything is written.
const fail = [];
const check = (ok, msg) => { if (!ok) fail.push(msg); };
check(S.wellW - S.packW >= 2 && S.wellH - S.packH >= 2, 'pack needs 1 mm per side in the well');
check(2 * S.packT + 1 <= S.wellD, 'two packs plus 1 mm headroom must fit the well depth');
check(S.endMargin - S.notchR >= 15, 'at least 15 mm of foam behind each finger notch');
check(S.trayW <= S.innerW - 2 && S.trayH <= S.innerH - 2, 'tray needs 1 mm per side');
const all = [...rodChannels, ...Object.values(wells)];
all.forEach((a, i) => {
  check(a.x >= 8 && a.y >= 8 && a.x + a.w <= S.trayW - 8 && a.y + a.h <= S.trayH - 8, `well ${i} leaves under 8 mm of tray edge`);
  check(a.d <= S.trayD - S.trayFloor, `well ${i} is deeper than the tray allows`);
  all.slice(i + 1).forEach((b, j) => check(a.x + a.w + 3 <= b.x || b.x + b.w + 3 <= a.x || a.y + a.h + 3 <= b.y || b.y + b.h + 3 <= a.y, `wells ${i} and ${i + 1 + j} are closer than 3 mm`));
});
check(wells.sleeve.w >= S.sleeve.w + 4 && wells.sleeve.h >= S.sleeve.h + 4, 'sleeve clearance');
check(S.sleeve.w >= S.card.h + 5 && S.sleeve.h >= S.card.w + 5, 'sleeve must hold a 5 x 7 inch card');
check(wells.dealer.w >= tile.w + 2 && wells.dealer.h >= tile.h + 2, 'dealer tile clearance');
check(S.rod.dia <= 13 && S.rod.len + 4 <= S.trayW - 16, 'rods fit their channels');
check(S.die + 4 <= wells.pouch.d, 'dice pouch height');
if (fail.length) { console.error(fail.join('\n')); process.exit(1); }

const area = tile.w * tile.h - (4 - Math.PI) * 4; // 2 mm plan corners
const grams = (t, density) => area * t * density / 1000;
const n = (v, d = 1) => Number(v.toFixed(d)).toString();

// ---------- SVG helpers ----------
const C = { ink: '#1a2137', paper: '#fbf6ec', board: '#27304d', foam: '#3b3a40', foamLight: '#55535b', ivory: '#efe2cb', bronze: '#af6b4f', bone: '#e6dccb', line: '#1a2137', mute: '#6b6459', ask: '#9a3b24' };
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const rect = (x, y, w, h, fill, o = {}) => `<rect x="${n(x, 2)}" y="${n(y, 2)}" width="${n(w, 2)}" height="${n(h, 2)}" fill="${fill}" stroke="${o.stroke ?? C.line}" stroke-width="${o.sw ?? 0.8}"${o.rx ? ` rx="${o.rx}"` : ''}${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}${o.op ? ` opacity="${o.op}"` : ''}/>`;
const text = (x, y, s, o = {}) => `<text x="${n(x, 2)}" y="${n(y, 2)}" font-size="${o.size ?? 10}" text-anchor="${o.anchor ?? 'middle'}" fill="${o.fill ?? C.ink}"${o.bold ? ' font-weight="600"' : ''}${o.rot ? ` transform="rotate(${o.rot} ${n(x, 2)} ${n(y, 2)})"` : ''}>${esc(s)}</text>`;
const line = (x1, y1, x2, y2, o = {}) => `<line x1="${n(x1, 2)}" y1="${n(y1, 2)}" x2="${n(x2, 2)}" y2="${n(y2, 2)}" stroke="${o.stroke ?? C.line}" stroke-width="${o.sw ?? 0.7}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}/>`;
const tick = (x, y, vertical) => vertical ? line(x - 3, y, x + 3, y) : line(x, y - 3, x, y + 3);
const dimH = (x1, x2, y, label, o = {}) => line(x1, y, x2, y, { stroke: C.bronze }) + tick(x1, y) + tick(x2, y) + text((x1 + x2) / 2, y + (o.above ? -4 : 11), label, { size: o.size ?? 9.5, fill: C.ink });
const dimV = (x, y1, y2, label, o = {}) => line(x, y1, x, y2, { stroke: C.bronze }) + tick(x, y1, true) + tick(x, y2, true) + text(x + (o.left ? -5 : 5), (y1 + y2) / 2 + 3, label, { size: o.size ?? 9.5, anchor: o.left ? 'end' : 'start' });
const callout = (num, x, y, tx, ty) => (tx === undefined ? '' : line(x, y, tx, ty, { stroke: C.ink, sw: 0.6 }) + `<circle cx="${n(tx, 2)}" cy="${n(ty, 2)}" r="1.6" fill="${C.ink}"/>`) + `<circle cx="${n(x, 2)}" cy="${n(y, 2)}" r="8.5" fill="${C.paper}" stroke="${C.ink}" stroke-width="1"/>` + text(x, y + 3.6, num, { size: 10, bold: true });
const svg = (w, h, label, body, minWidth = 560) => `<div class="scroll"><svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}" style="min-width:${minWidth}px" font-family="Jost, 'Avenir Next', Futura, sans-serif">${body}</svg></div>`;

// ---------- Figure 1: exploded cross-section, front to back ----------
function exploded() {
  const k = 1.5, ox = 60, W = S.outerH * k;
  let b = '', y = 34;
  const inner = ox + S.wall * k;
  // lid with spine (rear, right) and magnetic flap (front, left)
  b += rect(ox - 4, y, W + 8, S.lid * k, C.board);
  b += rect(ox - 4 - S.lid * k, y, S.lid * k, S.flap * k, C.board);
  b += rect(ox + W + 4, y, S.lid * k, 46, C.board);
  b += rect(ox - 4 - S.lid * k + 0.8, y + S.flap * k - 20, 2.9, 12, C.bronze, { sw: 0 });
  const lidY = y + 2;
  y += 78;
  // accessory tray
  const tx = inner + 1.5, tw = S.trayH * k, trayY = y, th = S.trayD * k;
  b += rect(tx, y, tw, th, C.foam);
  rodChannels.forEach(c => { b += rect(tx + c.y * k, y, c.h * k, c.d * k, C.paper, { sw: 0.5 }); b += `<circle cx="${n(tx + (c.y + c.h / 2) * k, 2)}" cy="${n(y + (c.d - S.rod.dia / 2) * k, 2)}" r="${S.rod.dia / 2 * k}" fill="${C.bone}" stroke="${C.line}" stroke-width="0.6"/>`; });
  const sw = wells.sleeve; b += rect(tx + sw.y * k, y, sw.h * k, sw.d * k, C.paper, { sw: 0.5 });
  b += rect(tx + (sw.y + 2) * k, y + (sw.d - S.sleeve.t) * k, S.sleeve.h * k, S.sleeve.t * k, C.board, { sw: 0.5 });
  y += th + 26;
  // two wrapped packs lifted clear of the foam
  const px = inner + S.endMargin * k + (S.wellH - S.packH) / 2 * k, pw = S.packH * k, packY = y;
  for (let i = 0; i < 2; i++) {
    const py = y + i * (S.packT * k + 3);
    b += rect(px, py, pw, S.packT * k, C.ivory, { sw: 0.5 });
    for (let c = 1; c < S.rows; c++) b += line(px + c * pw / S.rows, py, px + c * pw / S.rows, py + S.packT * k, { sw: 0.35 });
    b += rect(px, py + S.packT * k / 3, pw, S.packT * k / 3, C.board, { sw: 0 });
    b += rect(px, py + 2 * S.packT * k / 3, pw, S.packT * k / 3, '#d9a878', { sw: 0, op: 0.75 });
    b += rect(px - 1, py - 1, pw + 2, S.packT * k + 2, 'none', { stroke: '#8fa3b8', dash: '3 2', sw: 0.7 });
  }
  y += 2 * S.packT * k + 3 + 24;
  // foam insert with one well in section
  const fx = inner, fw = S.innerH * k, foamY = y, fh = S.foamT * k;
  b += rect(fx, y, fw, fh, C.foam);
  b += rect(fx + S.endMargin * k, y, S.wellH * k, S.wellD * k, C.paper, { sw: 0.5 });
  b += rect(fx + (S.endMargin - S.notchR) * k, y, S.notchR * k, S.wellD * k, C.paper, { sw: 0.5, dash: '2 2' });
  b += rect(fx + (S.endMargin + S.wellH) * k, y, S.notchR * k, S.wellD * k, C.paper, { sw: 0.5, dash: '2 2' });
  y += fh + 24;
  // rigid base tray
  const baseY = y, bh = S.wallTop * k;
  b += `<path d="M${ox} ${y} v${bh} h${W} v${-bh} h${-S.wall * k} v${bh - S.base * k} h${-(W - 2 * S.wall * k)} v${-(bh - S.base * k)} z" fill="${C.board}" stroke="${C.line}" stroke-width="0.8"/>`;
  const H = y + bh + 30, cx = ox + W + 62;
  b += callout(1, cx, lidY + 2, ox + W - 30, lidY);
  b += callout(2, cx, lidY + 34, ox + W + 8, lidY + 30);
  b += callout(3, 22, lidY + 50, ox - 6, lidY + 50);
  b += callout(4, cx, trayY + th - 4, tx + tw - 6, trayY + th - 8);
  b += callout(5, 22, trayY + 8, tx + (rodChannels[1].y + 6) * k, trayY + 10);
  b += callout(6, cx, trayY + 2, tx + (sw.y + sw.h - 8) * k, trayY + 5);
  b += callout(7, cx, packY + S.packT * k, px + pw, packY + S.packT * k / 2);
  b += callout(8, cx, foamY + fh / 2, fx + fw - 8, foamY + fh / 2);
  b += callout(9, 22, foamY + 14, fx + (S.endMargin - S.notchR / 2) * k, foamY + 14);
  b += callout(10, cx, baseY + bh / 2, ox + W - 2, baseY + bh / 2);
  b += text(ox - 6, H - 8, 'FRONT', { size: 9, fill: C.mute, anchor: 'start' }) + text(ox + W + 6, H - 8, 'REAR / HINGE', { size: 9, fill: C.mute, anchor: 'end' });
  return svg(cx + 24, H, 'Exploded cross-section of the Vignette box from front to back, showing lid, accessory tray, two wrapped tile packs, foam insert and rigid base', b, 520);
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
  const fx = ox + S.wall * k, f0 = S.base;
  b += rect(fx, yOf(f0 + S.foamT), S.innerH * k, S.foamT * k, C.foam);
  const wx = fx + S.endMargin * k, w0 = f0 + S.foamFloor;
  b += rect(wx, yOf(w0 + S.wellD), S.wellH * k, S.wellD * k, C.paper, { sw: 0.5 });
  for (let i = 0; i < 2; i++) {
    const py = yOf(w0 + (i + 1) * S.packT), px = wx + (S.wellH - S.packH) / 2 * k;
    b += rect(px, py, S.packH * k, S.packT * k, C.ivory, { sw: 0.5 });
    b += rect(px, py + S.packT * k / 3, S.packH * k, S.packT * k / 3, C.board, { sw: 0 });
    b += rect(px, py + 2 * S.packT * k / 3, S.packH * k, S.packT * k / 3, '#d9a878', { sw: 0, op: 0.75 });
  }
  const t0 = f0 + S.foamT, tx = fx + 2;
  b += rect(tx, yOf(t0 + S.trayD), S.trayH * k, S.trayD * k, C.foamLight);
  rodChannels.forEach(c => { b += rect(tx + c.y * k, yOf(t0 + S.trayD), c.h * k, c.d * k, C.paper, { sw: 0.4 }); b += `<circle cx="${n(tx + (c.y + c.h / 2) * k, 2)}" cy="${n(yOf(t0 + S.trayD - c.d + S.rod.dia / 2), 2)}" r="${S.rod.dia}" fill="${C.bone}" stroke="${C.line}" stroke-width="0.6"/>`; });
  const sw = wells.sleeve;
  b += rect(tx + sw.y * k, yOf(t0 + S.trayD), sw.h * k, sw.d * k, C.paper, { sw: 0.4 });
  b += rect(tx + (sw.y + 2) * k, yOf(t0 + S.trayD - sw.d + S.sleeve.t), S.sleeve.h * k, S.sleeve.t * k, C.board, { sw: 0.4 });
  // dimension ladder
  const lx = ox + W + 16;
  const steps = [[0, S.base, `${S.base} mm base board`], [S.base, w0, `${S.foamFloor} mm foam floor`], [w0, w0 + S.wellD, `${S.wellD} mm tile well, two ${n(S.packT)} mm packs`], [t0, t0 + S.trayD, `${S.trayD} mm accessory tray`], [t0 + S.trayD, S.wallTop, `${S.lidGap} mm lid clearance`], [S.wallTop, S.total, `${S.lid} mm lid board`]];
  steps.forEach(([a, c, label], i) => { const ya = yOf(a), yc = yOf(c); b += line(lx, ya, lx, yc, { stroke: C.bronze, sw: 1.4 }) + tick(lx, ya, true) + tick(lx, yc, true); const ly = top + 10 + (steps.length - 1 - i) * 25; b += line(lx + 3, (ya + yc) / 2, lx + 18, ly - 3, { sw: 0.4, stroke: C.mute }) + text(lx + 21, ly, label, { anchor: 'start', size: 11.5 }); });
  b += dimV(ox - 14, yOf(S.total), yOf(0), `${S.total}`, { left: true, size: 11.5 });
  b += dimH(ox, ox + W, yOf(0) + 16, `${S.outerH} mm front to back`, { size: 11.5 });
  return svg(lx + 232, yOf(0) + 38, `Assembled cross-section. The stack is ${S.total} millimetres tall`, b, 600);
}

// ---------- Figure 3: tile layer plan ----------
function tilePlan() {
  const k = 1.1, ox = 44, oy = 40;
  let b = rect(ox, oy, S.outerW * k, S.outerH * k, C.board);
  const fx = ox + S.wall * k, fy = oy + S.wall * k;
  b += rect(fx, fy, S.innerW * k, S.innerH * k, C.foam);
  const names = [['Pack 1 over Pack 2'], ['Pack 3 over Pack 4']];
  for (let wI = 0; wI < 2; wI++) {
    const wx = fx + (S.sideMargin + wI * (S.wellW + S.divider)) * k, wy = fy + S.endMargin * k;
    for (const ny of [wy, wy + S.wellH * k]) b += `<circle cx="${n(wx + S.wellW * k / 2, 2)}" cy="${n(ny, 2)}" r="${S.notchR * k}" fill="${C.paper}" stroke="${C.line}" stroke-width="0.6"/>`;
    b += rect(wx, wy, S.wellW * k, S.wellH * k, C.paper, { sw: 0.6 });
    const px = wx + (S.wellW - S.packW) / 2 * k, py = wy + (S.wellH - S.packH) / 2 * k;
    for (let r = 0; r < S.rows; r++) for (let c = 0; c < S.cols; c++) b += rect(px + (S.film + c * tile.h) * k, py + (S.film + r * tile.w) * k, tile.h * k, tile.w * k, C.ivory, { sw: 0.35, rx: 1.6 });
    b += rect(px, py, S.packW * k, S.packH * k, 'none', { stroke: '#8fa3b8', dash: '3 2', sw: 0.8 });
    b += rect(wx + S.wellW * k / 2 - 54, wy + S.wellH * k / 2 - 10, 108, 19, C.paper, { rx: 9, sw: 0.6 }) + text(wx + S.wellW * k / 2, wy + S.wellH * k / 2 + 3.5, names[wI][0], { size: 10, bold: true });
  }
  const bx = ox + S.outerW * k, by = oy + S.outerH * k, wx0 = fx + S.sideMargin * k, wy0 = fy + S.endMargin * k;
  b += dimH(ox, bx, by + 16, `${S.outerW} outside`);
  b += dimV(bx + 12, oy, by, `${S.outerH}`);
  b += dimH(wx0, wx0 + S.wellW * k, oy - 10, `${S.wellW} well`, { above: true });
  b += dimH(wx0 + S.wellW * k, wx0 + (S.wellW + S.divider) * k, oy - 22, `${S.divider}`, { above: true });
  b += dimV(ox - 12, wy0, wy0 + S.wellH * k, `${S.wellH}`, { left: true });
  b += dimV(ox - 12, fy, wy0, `${S.endMargin}`, { left: true });
  b += callout(8, fx + (S.sideMargin + S.wellW + S.divider / 2) * k, fy + 14);
  b += callout(9, wx0 + S.wellW * k / 2 + 30, fy + 12, wx0 + S.wellW * k / 2 + 8, wy0 - 6);
  b += text(ox, by + 34, 'FRONT (magnetic flap)', { size: 9, fill: C.mute, anchor: 'start' }) + text(ox, oy - 26, 'REAR (hinge)', { size: 9, fill: C.mute, anchor: 'start' });
  return svg(bx + 44, by + 42, 'Plan of the tile layer: two foam wells, each holding two wrapped packs of forty tiles laid five by eight', b);
}

// ---------- Figure 4: accessory tray plan ----------
function trayPlan() {
  const k = 1.1, ox = 44, oy = 30, th = S.trayH * k;
  const X = mm => ox + mm * k, Y = mm => oy + th - mm * k; // tray y runs front (bottom) to rear (top)
  const box = (w, fill, o) => rect(X(w.x), Y(w.y + w.h), w.w * k, w.h * k, fill, o);
  let b = rect(ox, oy, S.trayW * k, th, C.foamLight);
  rodChannels.forEach(c => { b += box(c, C.foam, { sw: 0.5 }); b += rect(X(c.x + 2), Y(c.y + c.h - 0.5), S.rod.len * k, S.rod.dia * k, C.bone, { sw: 0.5, rx: S.rod.dia * k / 2 }); });
  b += rect(X(S.trayW / 2 - 16), Y(rodsTop + 2), 32 * k, (rodsTop - 10 + 4) * k, 'none', { dash: '3 2', sw: 0.6, stroke: C.paper });
  const sw = wells.sleeve; b += box(sw, C.foam, { sw: 0.5 });
  b += rect(X(sw.x + 2), Y(sw.y + 2 + S.sleeve.h), S.sleeve.w * k, S.sleeve.h * k, C.board, { sw: 0.5, rx: 1 });
  b += rect(X(sw.x + 2 + (S.sleeve.w - S.card.h) / 2), Y(sw.y + 2 + (S.sleeve.h + S.card.w) / 2), S.card.h * k, S.card.w * k, 'none', { stroke: C.bone, dash: '3 2', sw: 0.6 });
  b += `<circle cx="${n(X(sw.x + 2 + S.sleeve.w / 2), 2)}" cy="${n(Y(sw.y + 2 + S.sleeve.h / 2), 2)}" r="13" fill="none" stroke="#3a4567" stroke-width="1.4"/>`;
  b += `<circle cx="${n(X(sw.x + sw.w), 2)}" cy="${n(Y(sw.y + sw.h / 2), 2)}" r="9" fill="${C.foam}" stroke="${C.line}" stroke-width="0.5"/>`;
  const pw = wells.pouch; b += box(pw, C.foam, { sw: 0.5 });
  b += rect(X(pw.x + 7), Y(pw.y + pw.h - 8), (pw.w - 14) * k, (pw.h - 16) * k, C.board, { sw: 0.5, rx: 9 });
  for (const dx of [-11, 11]) b += rect(X(pw.x + pw.w / 2 + dx - S.die / 2), Y(pw.y + pw.h / 2 + S.die / 2), S.die * k, S.die * k, '#141a2c', { stroke: C.bronze, dash: '2 2', sw: 0.6, rx: 2 });
  const dw = wells.dealer; b += box(dw, C.foam, { sw: 0.5 });
  b += rect(X(dw.x + (dw.w - tile.w) / 2), Y(dw.y + (dw.h + tile.h) / 2), tile.w * k, tile.h * k, C.bronze, { sw: 0.5, rx: 2 });
  for (const sx of [0, S.trayW]) b += rect(X(sx) - (sx ? 0 : 9), Y(S.trayH / 2 + 12), 9, 24 * k, C.bronze, { sw: 0.5, rx: 2 });
  const bx = X(S.trayW), by = oy + th;
  b += dimH(ox, bx, by + 16, `${S.trayW} tray`);
  b += dimV(bx + 16, oy, by, `${S.trayH}`);
  b += dimH(X(sw.x), X(sw.x + sw.w), oy - 8, `${sw.w} × ${sw.h} sleeve well`, { above: true });
  b += dimH(X(pw.x), X(pw.x + pw.w), oy - 8, `${pw.w} × ${pw.h}`, { above: true });
  b += callout(6, X(sw.x + 26), Y(sw.y + sw.h - 22));
  b += callout(11, X(pw.x + pw.w / 2), Y(pw.y + pw.h + 1) - 12, X(pw.x + pw.w / 2), Y(pw.y + pw.h - 14));
  b += callout(12, X(dw.x + dw.w / 2), Y(dw.y + dw.h) - 16, X(dw.x + dw.w / 2), Y(dw.y + dw.h - 8));
  b += callout(5, X(40), Y(rodsTop + 5), X(48), Y(rodsTop - 6));
  b += callout(13, ox - 22, Y(S.trayH / 2 + 26), ox - 5, Y(S.trayH / 2));
  b += text(ox, by + 34, 'FRONT', { size: 9, fill: C.mute, anchor: 'start' });
  return svg(bx + 50, by + 42, 'Plan of the accessory tray: guide sleeve, dice pouch, dealer tile and four rods in their own wells', b);
}

// ---------- Question diagrams ----------
const mini = (w, h, label, body) => svg(w, h, label, body, 430);
function qTop() {
  const cols = [['A', 'Rigid tray', true, false], ['B', 'Zip pouch only', false, true], ['C', 'Tray + flat pouch', true, true]];
  let b = '';
  cols.forEach(([id, name, tray, pouch], i) => {
    const x = 14 + i * 112, base = 128, k = 1.1; let y = base;
    const lay = (mm, fill, lab) => { y -= mm * k; b += rect(x, y, 92, mm * k, fill, { sw: 0.5 }); if (lab) b += text(x + 46, y + mm * k / 2 + 3, lab, { size: 8.5, fill: fill === C.ivory || fill === C.bone ? C.ink : C.paper }); };
    lay(3, C.board); lay(S.foamT, C.foam, 'tiles in foam');
    let total = 3 + S.foamT + S.lidGap + S.lid;
    if (tray) { lay(S.trayD, C.foamLight, 'tray'); total += S.trayD; }
    if (pouch) { const mm = tray ? 8 : 25; lay(mm, C.bone, tray ? '' : 'pouch'); total += mm; }
    y -= S.lidGap * k; lay(3, C.board);
    b += text(x + 46, base + 14, `${id}  ${name}`, { size: 10, bold: true }) + text(x + 46, base + 29, `${total} mm tall`, { size: 9.5, fill: C.mute });
  });
  return mini(350, 166, 'Three options for the layer above the tiles: rigid tray, zip pouch only, or tray with a flat pouch on top', b);
}
function qRod() {
  const k = 0.72, x = 16; let b = '<g transform="translate(0 10)">';
  for (let i = 0; i < 19; i++) b += rect(x + i * tile.w * k, 22, tile.w * k, 20, C.ivory, { sw: 0.4, rx: 1.5 });
  b += dimH(x, x + 19 * tile.w * k, 12, `one wall, 19 tiles = ${n(19 * tile.w, 0)} mm`, { above: true });
  const off = (19 * tile.w - S.rod.len) / 2;
  b += rect(x + off * k, 50, S.rod.len * k, 9, C.bone, { rx: 4.5, sw: 0.6 }) + text(x + (off + S.rod.len / 2) * k, 72, `longest rod the box holds: ${S.rod.len} mm`, { size: 9.5 });
  b += rect(x, 84, 19 * tile.w * k, 9, 'none', { rx: 4.5, dash: '3 2', stroke: C.ask }) + text(x + 19 * tile.w * k / 2, 106, `rod that spans a full wall: ${n(19 * tile.w, 0)} mm, box grows ${n(19 * tile.w - S.rod.len, 0)} mm longer`, { size: 9.5, fill: C.ask });
  b += '</g>';
  return mini(340, 128, 'A 340 millimetre rod is shorter than a 19 tile wall, which is 422 millimetres', b);
}
function qDealer() {
  let b = ''; const k = 3.2, base = 78;
  const opts = [[3, C.bronze], [5, C.bronze], [8, C.bronze], [14, C.bronze]];
  opts.forEach(([t, fill], i) => {
    const x = 20 + i * 62;
    b += rect(x, base - t * k, tile.w * 1.6, t * k, fill, { rx: 1.5, sw: t === S.dealer.t ? 1.6 : 0.6 });
    b += text(x + tile.w * 0.8, base + 13, `${t} mm`, { size: 10, bold: t === S.dealer.t }) + text(x + tile.w * 0.8, base + 28, `${n(grams(t, 7.9), 0)} g`, { size: 10, fill: C.mute });
  });
  const x = 20 + 4 * 62 + 8;
  b += rect(x, base - 14 * k, tile.w * 1.6, 14 * k, C.ivory, { rx: 1.5, sw: 0.6 }) + rect(x, base - 14 * k * 2 / 3, tile.w * 1.6, 14 * k / 3, C.board, { sw: 0 }) + text(x + tile.w * 0.8, base + 13, 'acrylic tile', { size: 9.5 }) + text(x + tile.w * 0.8, base + 28, `${n(grams(14, 1.18), 1)} g`, { size: 10, fill: C.mute });
  return mini(340, 116, 'Dealer tile weight by thickness in stainless steel, beside a playing tile for comparison', b);
}
function qPacks() {
  const groups = [['Craks', 36], ['Bams', 36], ['Dots', 36], ['Winds, dragons, flowers, jokers', 44]];
  let b = ''; const k = 5, x0 = 14;
  groups.forEach(([name, count], i) => {
    const y = 12 + i * 24;
    b += rect(x0, y, Math.min(count, 40) * k, 13, C.ivory, { sw: 0.5 });
    if (count > 40) b += rect(x0 + 40 * k, y, (count - 40) * k, 13, C.ask, { sw: 0.5 });
    b += text(x0 + 4, y + 10, `${name}: ${count}`, { size: 9, anchor: 'start' });
    if (count < 40) b += rect(x0 + count * k, y, (40 - count) * k, 13, 'none', { dash: '2 2', sw: 0.5 }) + text(x0 + 40 * k + 6, y + 10, `${40 - count} spare slots`, { size: 8.5, anchor: 'start', fill: C.mute });
  });
  b += line(x0 + 40 * k, 6, x0 + 40 * k, 108, { stroke: C.ink, dash: '3 2' }) + text(x0 + 40 * k - 3, 118, 'a pack holds 40', { size: 9, anchor: 'end' });
  b += text(x0 + 40 * k + 4, 118, '4 too many', { size: 9, anchor: 'start', fill: C.ask });
  return mini(350, 126, 'The 44 honour, flower and joker tiles do not fit one 40 tile pack', b);
}
function qDice() {
  let b = ''; const k = 3;
  [[16, 'standard'], [19, 'casino size']].forEach(([mm, name], i) => {
    const x = 40 + i * 130, y = 70 - mm * k;
    b += rect(x, y, mm * k, mm * k, '#1a2137', { rx: 6 });
    for (const [px, py] of [[.26, .26], [.74, .26], [.5, .5], [.26, .74], [.74, .74]]) b += `<circle cx="${n(x + px * mm * k, 2)}" cy="${n(y + py * mm * k, 2)}" r="${mm * k * .085}" fill="${C.bronze}"/>`;
    b += text(x + mm * k / 2, 86, `${mm} mm, ${name}`, { size: 10 });
  });
  b += rect(266, 70 - tile.h * k / 1.5, tile.w * k / 1.5, tile.h * k / 1.5, C.ivory, { rx: 3, sw: 0.5 }) + text(266 + tile.w, 86, 'tile for scale', { size: 9, fill: C.mute });
  return mini(340, 96, 'Navy dice with bronze pips at 16 and 19 millimetres', b);
}
function qSkin() {
  let b = '';
  [['#1a2137', 'Navy soft-touch', 'the handoff brief'], ['#a58d74', 'Warm tan', 'your inspiration photo']].forEach(([fill, name, src], i) => {
    const x = 20 + i * 160;
    b += rect(x, 10, 130, 54, fill, { rx: 2 });
    b += `<circle cx="${x + 65}" cy="37" r="13" fill="none" stroke="${i ? '#927b63' : '#252d47'}" stroke-width="2"/>`;
    b += text(x + 65, 80, name, { size: 10, bold: true }) + text(x + 65, 95, src, { size: 9, fill: C.mute });
  });
  return mini(340, 106, 'Exterior colour: navy from the brief, or tan like the inspiration box', b);
}

// ---------- Page ----------
const parts = [
  [1, 'Lid', `${S.lid} mm rigid board, navy soft-touch wrap. Otto mark blind-debossed outside. “The art of gathering.” printed inside.`],
  [2, 'Spine and hinge', `Wrapped board hinge on the long rear edge, as in your reference. Spine height ${S.wallTop} mm.`],
  [3, 'Magnetic flap', `${S.flap} mm front flap with two concealed magnets that meet steel plates in the front wall. Flap height is my proposal.`],
  [4, 'Accessory tray', `${S.trayW} × ${S.trayH} × ${S.trayD} mm. Charcoal foam with a flocked face on a ${S.trayFloor} mm board. Rests on the foam rim and divider, never on tile faces.`],
  [5, 'Four rods', `Bone silicone over a rigid core. ${S.rod.len} × Ø${S.rod.dia} mm each, in separate channels so they don't rub.`],
  [6, 'Guide sleeve', `${S.sleeve.w} × ${S.sleeve.h} × ${S.sleeve.t} mm navy sleeve with a blind-embossed mark. Holds four 5 × 7 in cards (${S.card.w} × ${S.card.h} mm).`],
  [7, 'Tile packs', `Four shrink-wrapped packs of 40. Each ${n(S.packW)} × ${n(S.packH)} × ${n(S.packT)} mm: tiles touching, laid 5 × 8, long edge across the box.`],
  [8, 'Foam insert', `${S.innerW} × ${S.innerH} × ${S.foamT} mm charcoal foam. Two wells of ${S.wellW} × ${S.wellH} × ${S.wellD} mm, a ${S.divider} mm divider and a ${S.foamFloor} mm floor under the tiles.`],
  [9, 'Finger notches', `Ø${2 * S.notchR} mm, full depth, front and rear of each well. ${S.endMargin - S.notchR} mm of foam left behind each.`],
  [10, 'Rigid base', `${S.outerW} × ${S.outerH} mm outside, ${S.wall} mm walls and floor, ${S.wallTop} mm wall height.`],
  [11, 'Dice pouch', `Navy pouch in an ${wells.pouch.w} × ${wells.pouch.h} × ${wells.pouch.d} mm well. Two navy dice with bronze-filled pips.`],
  [12, 'Dealer tile', `Bronze-finished stainless steel, ${tile.w} × ${tile.h} × ${S.dealer.t} mm, about ${n(grams(S.dealer.t, 7.9), 0)} g. Otto mark engraved on one face, “Dealer” on the other.`],
  [13, 'Lift tabs', 'Fabric pull tabs on both short ends of the tray, so it lifts level.'],
];
const questions = [
  ['Tray, pouch, or both above the tiles?', qTop(), `You wrote “top tray or leather zip tile pouch.” A tray and a full pouch both come to ${S.total} mm, so height doesn't decide it. A tray gives each piece its own seat and a clean reveal. A pouch lets the pieces shift and scuff in transit. <b>I've drawn A.</b> If the pouch is really a travel bag for tiles, it's option C and the box grows to ${S.total + 8} mm.`],
  ['The rods can’t span a wall', qRod(), `An American wall is 19 tiles, ${n(19 * tile.w, 0)} mm. The longest rod this box holds is ${S.rod.len} mm, about 15 tiles. Either the rods are a short assist, or the box gets ${n(19 * tile.w - S.rod.len, 0)} mm longer. I also need the profile: round Ø${S.rod.dia} as drawn, or a flat bar that pushes a two-high wall more squarely.`],
  ['How heavy is “hefty”?', qDealer(), `At 3 mm, which is what the handoff specified, steel weighs ${n(grams(3, 7.9), 0)} g. That's three US quarters and won't read as premium. <b>I've drawn 8 mm, ${n(grams(8, 7.9), 0)} g</b>, nearly four playing tiles in the hand. A full 14 mm matches the tiles exactly at ${n(grams(14, 7.9), 0)} g.`],
  ['Which 40 tiles go in each pack?', qPacks(), `A playing set is 152 tiles, and 160 leaves 8 spares. Three suits pack neatly at 36 with 4 spares each. The other 44 don't fit one pack. Four of them have to move, or the last pack changes. I need your intended split before the renders show tile faces.`],
  ['Dice size', qDice(), `I've assumed 16 mm. A 19 mm die feels more substantial and still fits the well. Also confirm the pouch material: the navy leather-look of your reference, or fabric with a drawstring.`],
  ['Navy or tan outside?', qSkin(), `Your reference box is tan with a pale interior. The brief says navy soft-touch with a blind mark. I've kept navy. I'm also reading “bling embossed” as blind embossed, meaning pressed with no foil or ink.`],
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
<span class="eyebrow">Otto Mahjong / Vignette / packaging fit study</span>
<h1>Vignette box anatomy</h1>
<p>Every part of the presentation box, drawn to scale from the tile outward. The tile size is yours and fixed. Everything built around it is my proposal until a supplier samples it.</p>
<div class="facts">
<div><b>${S.outerW} × ${S.outerH} × ${S.total}</b><span>box outside, mm</span></div>
<div><b>160</b><span>tiles, 4 packs of 40</span></div>
<div><b>${n(grams(14, 1.18) * 160 / 1000, 2)} kg</b><span>tiles alone, cast acrylic</span></div>
<div><b>6</b><span>questions for you</span></div>
</div>
</header>

<section>
<span class="eyebrow">Start here</span>
<h2>Six things I need from you</h2>
<p>Each drawing shows why I can't settle it alone. The spec below uses my best guess for all six, so nothing is blocked while you decide.</p>
${questions.map(([title, pic, body], i) => `<div class="q"><h3><i>Q${i + 1}</i>${title}</h3>${pic}<p>${body}</p></div>`).join('\n')}
</section>

<section>
<span class="eyebrow">The whole box</span>
<h2>Thirteen parts, top to bottom</h2>
${figure('Exploded cross-section, front to back', exploded(), 'The box pulled apart in the order you would unpack it. Numbers match the list below. The dashed outlines are shrink film and finger notches.')}
<ol class="parts">${parts.map(([num, name, body]) => `<li><span class="num">${num}</span><span><b>${name}.</b> ${body}</span></li>`).join('')}</ol>
</section>

<section>
<span class="eyebrow">Height</span>
<h2>How ${S.total} mm adds up</h2>
${figure('Assembled cross-section', stack(), `Two packs stack to ${n(2 * S.packT)} mm in a ${S.wellD} mm well, which leaves ${n(S.wellD - 2 * S.packT)} mm so the tray never presses on a tile face.`)}
</section>

<section>
<span class="eyebrow">Layer one</span>
<h2>160 tiles in foam</h2>
${figure('Tile layer, seen from above', tilePlan(), `Each well takes two packs, one on the other. Tiles lie with the ${tile.h} mm edge across the box, five wide and eight deep. The dashed line is the shrink film.`)}
</section>

<section>
<span class="eyebrow">Layer two</span>
<h2>The accessory tray</h2>
${figure('Accessory tray, seen from above', trayPlan(), 'Each piece has its own well with at least 8 mm of foam to the tray edge and 3 mm between wells. The dashed outline on the sleeve is one 5 × 7 in guide card. The dashed box across the rods is a shared finger slot.')}
</section>

<section>
<span class="eyebrow">Specification</span>
<h2>Every dimension, and who decided it</h2>
<div class="tablewrap"><table>
<tr><th>Part</th><th>Size, mm</th><th>Finish</th><th>Source</th></tr>
<tr><td>Tile</td><td>${tile.w} × ${tile.h} × ${tile.t}</td><td>Three acrylic layers</td><td><span class="tag you">Yours</span></td></tr>
<tr><td>Tile pack, × 4</td><td>${n(S.packW)} × ${n(S.packH)} × ${n(S.packT)}</td><td>Clear shrink film, ${S.film} mm assumed</td><td><span class="tag mine">Proposed</span></td></tr>
<tr><td>Foam well, × 2</td><td>${S.wellW} × ${S.wellH} × ${S.wellD}</td><td>Charcoal foam, flocked</td><td><span class="tag mine">Proposed</span></td></tr>
<tr><td>Foam insert</td><td>${S.innerW} × ${S.innerH} × ${S.foamT}</td><td>${S.foamFloor} mm floor, ${S.divider} mm divider</td><td><span class="tag mine">Proposed</span></td></tr>
<tr><td>Box outside</td><td>${S.outerW} × ${S.outerH} × ${S.total}</td><td>Navy soft-touch, blind mark</td><td><span class="tag open">Q6</span></td></tr>
<tr><td>Accessory tray</td><td>${S.trayW} × ${S.trayH} × ${S.trayD}</td><td>Foam on ${S.trayFloor} mm board, two lift tabs</td><td><span class="tag open">Q1</span></td></tr>
<tr><td>Guide sleeve</td><td>${S.sleeve.w} × ${S.sleeve.h} × ${S.sleeve.t}</td><td>Navy, blind-embossed mark</td><td><span class="tag you">Yours</span></td></tr>
<tr><td>Guide cards, × 4</td><td>${S.card.w} × ${S.card.h}</td><td>5 × 7 in</td><td><span class="tag you">Yours</span></td></tr>
<tr><td>Rods, × 4</td><td>${S.rod.len} × Ø${S.rod.dia}</td><td>Bone silicone over a rigid core</td><td><span class="tag open">Q2</span></td></tr>
<tr><td>Dice, × 2</td><td>${S.die} cube</td><td>Navy, bronze-filled pips</td><td><span class="tag open">Q5</span></td></tr>
<tr><td>Dealer tile</td><td>${tile.w} × ${tile.h} × ${S.dealer.t}</td><td>Bronze-finished stainless, engraved both faces</td><td><span class="tag open">Q3</span></td></tr>
<tr><td>Pack contents</td><td>4 × 40</td><td>Split not decided</td><td><span class="tag open">Q4</span></td></tr>
</table></div>
</section>

<section>
<span class="eyebrow">Against the earlier brief</span>
<h2>What I changed from the handoff, and why</h2>
<div class="tablewrap"><table>
<tr><th>Handoff</th><th>Now</th><th>Reason</th></tr>
<tr><td>0.35 mm gap between tiles in a pack</td><td>Tiles touching</td><td>Shrink film pulls tiles tight. A render with gaps would look wrong.</td></tr>
<tr><td>0.35 mm liner under the tiles</td><td>${S.foamFloor} mm foam floor</td><td>Die-cut foam needs a floor to stay in one piece.</td></tr>
<tr><td>Two paddles and optional sticks</td><td>Four rods</td><td>Your new brief.</td></tr>
<tr><td>Three Charleston coins</td><td>Removed</td><td>Not in your new brief.</td></tr>
<tr><td>3 mm coil-engraved collectible</td><td>${S.dealer.t} mm dealer tile, mark and “Dealer”</td><td>Your new brief. Thicker because 3 mm weighs only ${n(grams(3, 7.9), 0)} g.</td></tr>
<tr><td>112 × 94 mm pouch well</td><td>${wells.pouch.w} × ${wells.pouch.h} mm</td><td>Two dice need far less room.</td></tr>
<tr><td>30 mm tray, 69 mm box</td><td>${S.trayD} mm tray, ${S.total} mm box</td><td>Nothing in the tray is taller than ${wells.pouch.d} mm.</td></tr>
</table></div>
<p>Weights assume cast acrylic at 1.18 g/cm³ and stainless steel at 7.9 g/cm³. Film thickness, foam grade, magnet strength and board caliper are placeholders for a packaging supplier to confirm.</p>
</section>
</main>
</body>
</html>
`;
fs.writeFileSync(new URL('./index.html', import.meta.url), html);
console.log(`fit checks passed; box ${S.outerW} x ${S.outerH} x ${S.total} mm; wrote index.html (${html.length} bytes)`);
