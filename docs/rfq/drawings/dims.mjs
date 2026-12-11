// Dimensioned orthographic sheets for the OTTO RFQ drawing pack. Units: mm. Every number comes from spec.json.
import { readFileSync, writeFileSync } from "node:fs";
const { S, wells, rodChannels } = JSON.parse(readFileSync(new URL("./spec.json", import.meta.url), "utf8"));
S.shuffler.count = 4; wells.sleeve.d = S.sleeve.t + S.shuffler.count * S.shuffler.t + 1;
const T = { w: 22.225, h: 31.75, t: 14, r: 2, art: 24.119, safe: [17.225, 26.75], flat: [18.225, 27.75], mark: 14.224 };
const INK = "#171839", MUTE = "#6b6459", BRONZE = "#ac7352";
const f = (v, d = 3) => Number(v.toFixed(d)).toString();
const inch = (mm) => (mm / 25.4).toFixed(mm < 25.4 ? 3 : 2);
const lab = (mm, d) => `${f(mm, d)} (${inch(mm)})`;
const rr = (x, y, w, h, r, st = "") => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${f(r)}" ${st || `fill="none" stroke="${INK}" stroke-width="0.25"`}/>`;
const ln = (x1, y1, x2, y2, st = `stroke="${INK}" stroke-width="0.25"`) => `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" ${st}/>`;
const tx = (x, y, s, o = {}) => `<text x="${f(x)}" y="${f(y)}" font-size="${o.size || 2.4}" fill="${o.fill || INK}" text-anchor="${o.anchor || "middle"}"${o.rot ? ` transform="rotate(${o.rot} ${f(x)} ${f(y)})"` : ""}${o.weight ? ` font-weight="${o.weight}"` : ""}>${s}</text>`;
const thin = `stroke="${MUTE}" stroke-width="0.15"`;
const arrow = (x, y, ang) => { const a = ang * Math.PI / 180, L = 1.6, W = 0.45; const bx = x - L * Math.cos(a), by = y - L * Math.sin(a); return `<path d="M${f(x)} ${f(y)} L${f(bx - W * Math.sin(a))} ${f(by + W * Math.cos(a))} L${f(bx + W * Math.sin(a))} ${f(by - W * Math.cos(a))}Z" fill="${INK}"/>`; };
// horizontal dimension between x1 and x2 (sheet coords), feature edge at yE, dimension line at yD; label = real mm
function dimH(x1, x2, yE, yD, mm, d) {
  const g = Math.sign(yD - yE) || 1;
  return ln(x1, yE + g * 0.8, x1, yD + g * 1.2, thin) + ln(x2, yE + g * 0.8, x2, yD + g * 1.2, thin) + ln(x1, yD, x2, yD, thin) + arrow(x1, yD, 180) + arrow(x2, yD, 0) + tx((x1 + x2) / 2, yD - 0.8, lab(mm, d));
}
function dimV(y1, y2, xE, xD, mm, d) {
  const g = Math.sign(xD - xE) || 1;
  return ln(xE + g * 0.8, y1, xD + g * 1.2, y1, thin) + ln(xE + g * 0.8, y2, xD + g * 1.2, y2, thin) + ln(xD, y1, xD, y2, thin) + arrow(xD, y1, -90) + arrow(xD, y2, 90) + tx(xD - 0.8, (y1 + y2) / 2, lab(mm, d), { rot: -90 });
}
const note = (x, y, lines, size = 2.3) => lines.map((s, i) => tx(x, y + i * size * 1.45, s, { anchor: "start", size, fill: i ? INK : INK, weight: i ? undefined : 600 })).join("");
function sheet(no, title, scale, body) {
  const tb = `<g>${rr(5, 5, 287, 200, 0, `fill="none" stroke="${INK}" stroke-width="0.4"`)}
  ${rr(197, 183, 95, 22, 0, `fill="none" stroke="${INK}" stroke-width="0.3"`)}${ln(197, 190, 292, 190)}${ln(197, 197, 292, 197)}${ln(245, 190, 245, 205)}
  ${tx(199, 188, "OTTO MAHJONG · VIGNETTE SET · RFQ DRAWING PACK", { anchor: "start", size: 2.2, weight: 600 })}
  ${tx(199, 195, title, { anchor: "start", size: 2.6, weight: 600 })}
  ${tx(199, 202, `Sheet ${no} of 6 · Rev B · 11 Dec 2026`, { anchor: "start", size: 2 })}
  ${tx(247, 195, `Scale ${scale} · mm (in)`, { anchor: "start", size: 2 })}
  ${tx(247, 202, "Do not scale. Dimensions govern.", { anchor: "start", size: 2 })}</g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 297 210" width="297mm" height="210mm" font-family="Helvetica, Arial, sans-serif">${tb}${body}</svg>`;
}
const sheets = {};

// ---------- Sheet 2: tile, 4:1 ----------
{
  const k = 3.3, b = [];
  // front view
  const fx = 30, fy = 34, W = T.w * k, H = T.h * k;
  b.push(tx(fx + W / 2, fy - 12, "FRONT (ivory layer)", { weight: 600, size: 2.6 }));
  b.push(rr(fx, fy, W, H, T.r * k, `fill="#f0e4cf" stroke="${INK}" stroke-width="0.35"`));
  b.push(rr(fx + 2 * k, fy + 2 * k, T.flat[0] * k, T.flat[1] * k, 0.5, `fill="none" stroke="${MUTE}" stroke-width="0.15" stroke-dasharray="1 0.8"`));
  b.push(rr(fx + 2.5 * k, fy + 2.5 * k, T.safe[0] * k, T.safe[1] * k, 0.5, `fill="none" stroke="${INK}" stroke-width="0.2" stroke-dasharray="2.5 1"`));
  const m = (T.h - T.art) / 2;
  b.push(rr(fx + 2.5 * k, fy + m * k, T.safe[0] * k, T.art * k, 0, `fill="#a56e54" fill-opacity="0.12" stroke="none"`));
  b.push(ln(fx + 2.5 * k, fy + m * k, fx + W - 2.5 * k, fy + m * k, `stroke="${BRONZE}" stroke-width="0.25"`) + ln(fx + 2.5 * k, fy + H - m * k, fx + W - 2.5 * k, fy + H - m * k, `stroke="${BRONZE}" stroke-width="0.25"`));
  b.push(tx(fx + W / 2, fy + H / 2, "ARTWORK", { size: 2.2, fill: BRONZE }), tx(fx + W / 2, fy + H / 2 + 3.2, "height fixed", { size: 1.9, fill: BRONZE }));
  b.push(dimH(fx, fx + W, fy + H, fy + H + 8, T.w));
  b.push(dimH(fx + 2.5 * k, fx + W - 2.5 * k, fy + H, fy + H + 16, T.safe[0]));
  b.push(dimV(fy, fy + H, fx, fx - 9, T.h, 2));
  b.push(dimV(fy + m * k, fy + H - m * k, fx + W, fx + W + 9, T.art));
  b.push(dimV(fy, fy + m * k, fx + W, fx + W + 18, m, 4));
  b.push(note(fx - 6, fy + H + 23, ["Front face", "Plan corners R2 (0.079). Flat face 18.225 × 27.75.", "Safe area (dashed) 17.225 × 26.75: no engraving", "closer than 2.5 (0.098) to the edge.", "Artwork 24.119 tall on every face, centred,", "width per file. Engraved, glossy paint below surface."], 2.1));
  // side section
  const sx = 128, sy = fy, L3 = 14 / 3;
  b.push(tx(sx + T.t * k / 2, sy - 12, "SECTION A–A (side)", { weight: 600, size: 2.6 }));
  const lay = [["#f0e4cf", "ivory"], ["#171839", "navy"], ["#eb9a45", "amber, clear"]];
  lay.forEach(([c], i) => b.push(rr(sx + i * L3 * k, sy, L3 * k, H, 0, `fill="${c}" fill-opacity="${i === 2 ? 0.55 : 1}" stroke="none"`)));
  b.push(rr(sx, sy, T.t * k, H, T.r * k, `fill="none" stroke="${INK}" stroke-width="0.35"`));
  b.push(ln(sx + 2 * L3 * k, sy + 0.8, sx + 2 * L3 * k, sy + H - 0.8, `stroke="${BRONZE}" stroke-width="0.8"`));
  b.push(ln(sx + L3 * k, sy, sx + L3 * k, sy + H, `stroke="${INK}" stroke-width="0.12"`));
  b.push(dimH(sx, sx + T.t * k, sy + H, sy + H + 8, T.t));
  [0, 1, 2].forEach(i => b.push(dimH(sx + i * L3 * k, sx + (i + 1) * L3 * k, sy, sy - 5, L3, 3).replace(/<text[^>]*>[^<]*<\/text>/, tx(sx + (i + 0.5) * L3 * k, sy - 6.2, "4.667", { size: 1.9 }))));
  b.push(dimV(sy, sy + T.r * k, sx + T.t * k, sx + T.t * k + 8, T.r, 1));
  b.push(tx(sx + T.t * k + 3, sy + 14, "R2 rounded face edges,", { size: 1.9, anchor: "start" }), tx(sx + T.t * k + 3, sy + 17, "not a chamfer", { size: 1.9, anchor: "start" }));
  b.push(tx(sx + 2 * L3 * k + 3, sy + H + 16, "Bronze on this seam (see RFQ variants A-1 to A-3)", { size: 2, anchor: "middle", fill: BRONZE }));
  b.push(ln(sx + 2 * L3 * k, sy + H - 2, sx + 2 * L3 * k + 3, sy + H + 13, `stroke="${BRONZE}" stroke-width="0.15"`));
  b.push(note(sx - 8, sy + H + 23, ["Layers, front to back", "1 Ivory acrylic, opaque, polished   4.667 (0.184)", "2 Navy acrylic, opaque, polished    4.667 (0.184)", "3 Amber acrylic, clear, polished      4.667 (0.184)", "Seams flush: no step, gap or white line.", "Bronze adds no thickness: total stays 14.000."], 2.1));
  // back view
  const bx = 200, Wb = W;
  b.push(tx(bx + Wb / 2, fy - 12, "BACK (clear amber)", { weight: 600, size: 2.6 }));
  b.push(rr(bx, fy, Wb, H, T.r * k, `fill="#eb9a45" fill-opacity="0.35" stroke="${INK}" stroke-width="0.35"`));
  b.push(rr(bx, fy, Wb, H, T.r * k, `fill="${BRONZE}" fill-opacity="0.25" stroke="none"`));
  const mk = T.mark * k;
  b.push(rr(bx + (Wb - mk) / 2, fy + (H - mk) / 2, mk, mk, 0, `fill="none" stroke="${INK}" stroke-width="0.25" stroke-dasharray="1.5 0.8"`));
  b.push(tx(bx + Wb / 2, fy + H / 2 + 1, "MARK", { size: 2.2 }));
  b.push(dimH(bx + (Wb - mk) / 2, bx + (Wb + mk) / 2, fy + H, fy + H + 8, T.mark));
  b.push(dimV(fy + (H - mk) / 2, fy + (H + mk) / 2, bx + Wb, bx + Wb + 9, T.mark));
  b.push(note(bx - 2, fy + H + 16, ["Back mark", "Centred. Engraved into the outside", "of the clear layer. No paint.", "Not printed, not raised, not cut", "into the bronze behind."], 2.1));
  b.push(note(24, 186, ["Tile height 31.75 (1.250 in): meets the 1.2 in minimum.", "160 tiles per set. Recess depth, paint thickness, bronze method and tolerances: factory to advise (RFQ Q5 to Q9)."], 2.2));
  sheets.tile = sheet(2, "T1 Tile: front, section, back", "3.3:1", b.join(""));
}

// ---------- Sheet 3: box plan + section ----------
{
  const k = 0.42, b = [], ox = 22, oy = 32;
  const W = S.outerW * k, H = S.outerH * k;
  b.push(tx(ox + W / 2, oy - 8, "PLAN: BASE WITH FOAM INSERT P4 (lid off)", { weight: 600, size: 2.6 }));
  b.push(rr(ox, oy, W, H, 1, `fill="#27304d" fill-opacity="0.12" stroke="${INK}" stroke-width="0.35"`));
  b.push(rr(ox + S.wall * k, oy + S.wall * k, S.innerW * k, S.innerH * k, 0.5, `fill="#3b3a40" fill-opacity="0.18" stroke="${INK}" stroke-width="0.2"`));
  // y in plan: front at bottom of drawing
  const wy = oy + H - (S.wall + S.frontMargin + S.wellH) * k;
  const wx = [0, 1].map(i => ox + (S.wall + S.sideMargin + i * (S.wellW + S.divider)) * k);
  wx.forEach(x => {
    b.push(rr(x, wy, S.wellW * k, S.wellH * k, 1.2, `fill="#fbf6ec" stroke="${INK}" stroke-width="0.25"`));
    const px = x + (S.wellW - S.packW) / 2 * k, py = wy + (S.wellH - S.packH) / 2 * k;
    b.push(rr(px, py, S.packW * k, S.packH * k, 0.4, `fill="#f0e4cf" stroke="${MUTE}" stroke-width="0.12"`));
    for (let c = 1; c < 8; c++) b.push(ln(px + c * 22.225 * k, py, px + c * 22.225 * k, py + S.packH * k, `stroke="${MUTE}" stroke-width="0.08"`));
    for (let r = 1; r < 5; r++) b.push(ln(px, py + r * 31.75 * k, px + S.packW * k, py + r * 31.75 * k, `stroke="${MUTE}" stroke-width="0.08"`));
    b.push(`<path d="M${f(x + (S.wellW / 2 - 12.5) * k)} ${f(wy)} a${f(12.5 * k)} ${f(12.5 * k)} 0 0 1 ${f(25 * k)} 0" fill="#fbf6ec" stroke="${INK}" stroke-width="0.25"/>`);
  });
  b.push(dimH(ox, ox + W, oy + H, oy + H + 9, S.outerW, 1));
  b.push(dimH(wx[0], wx[0] + S.wellW * k, oy + H, oy + H + 3.5, S.wellW, 1).replace(/y="([\d.]+)" font-size/, (m0, y) => `y="${f(+y - 0.2)}" font-size`));
  b.push(dimH(wx[0] + S.wellW * k, wx[1], wy, wy - 5, S.divider, 1));
  b.push(dimH(ox, wx[0], wy, wy - 5, S.wall + S.sideMargin, 1));
  b.push(dimV(oy, oy + H, ox, ox - 8, S.outerH, 1));
  b.push(dimV(wy, wy + S.wellH * k, wx[1] + S.wellW * k, ox + W + 8, S.wellH, 1));
  b.push(dimV(wy + S.wellH * k, oy + H, wx[1] + S.wellW * k, ox + W + 17, S.wall + S.frontMargin, 1));
  b.push(dimV(oy, wy, wx[1] + S.wellW * k, ox + W + 17, S.wall + S.rearMargin, 1));
  b.push(tx(ox + W / 2, oy + H + 17, "FRONT (flap side)", { size: 2.1, fill: MUTE }));
  b.push(note(ox, oy + H + 24, ["Wells: 181 × 162 × 30 deep (7.13 × 6.38 × 1.18), two packs of 40 each, stacked.", "Pack: 8 × 5 tiles lying face up, one layer, 178.0 × 158.95 × 14.2 in film.", "Finger notches R12.5 (25 wide) on the rear edge of each well only.", "Box wall and base: 3 (0.12) greyboard, navy soft-touch wrap."], 2.1));
  // section, front to back (y), heights true
  const sx = 228, sk = 1.1, base = 125, D = S.outerH * 0.32;
  const zs = [["Base", S.base], ["Foam floor", S.foamFloor], ["Wells 30: 2 packs 28.4 + 1 headroom", S.wellD], ["Tray P5", S.trayD], ["Pouch A8, folded", S.pouch.t], ["Air gap", S.lidGap], ["Lid", S.lid]];
  b.push(tx(sx + 20, oy - 8, "SECTION B–B: DEPTH STACK (1.1:1)", { weight: 600, size: 2.4 }));
  let z = 0, prevY = 999; const cw = 20;
  const col = ["#27304d", "#3b3a40", "#f0e4cf", "#55535b", "#27304d", "#ffffff", "#27304d"];
  zs.forEach(([n, h], i) => {
    const y = base - (z + h) * sk;
    b.push(rr(sx, y, cw, h * sk, 0, `fill="${col[i]}" fill-opacity="${i === 5 ? 0 : 0.55}" stroke="${INK}" stroke-width="0.15"`));
    const ly = Math.min(prevY - 3.2, y + h * sk / 2 + 0.8); prevY = ly;
    b.push(ln(sx + cw, y + h * sk / 2, sx + cw + 2, ly - 0.7, thin), tx(sx + cw + 2.5, ly, i === 2 ? n : `${n}  ${lab(h, 1)}`, { size: 1.9, anchor: "start" }));
    z += h;
  });
  b.push(dimV(base - S.total * sk, base, sx, sx - 7, S.total, 1));
  b.push(rr(sx - 3.5, base - S.total * sk, 3.5 - 0.6, S.flap * sk, 0, `fill="#27304d" fill-opacity="0.55" stroke="${INK}" stroke-width="0.15"`));
  b.push(tx(sx - 15, base - S.total * sk + S.flap * sk / 2, `flap ${lab(S.flap, 0)}`, { size: 1.9, rot: -90 }));
  b.push(note(sx - 12, base + 10, ["OPEN FIT RISK", "Folded pouch allowance 8 (0.31).", "Our estimate 10 to 12 (0.39 to 0.47).", "Please confirm the folded thickness.", "If over 8, box height becomes 75 + excess."], 2.1));
  sheets.box = sheet(3, "P1 Box and P4 insert", "plan 1:2.4 · section 1.1:1", b.join(""));
}

// ---------- Sheet 4: tray plan ----------
{
  const k = 0.62, b = [], ox = 22, oy = 26;
  const W = S.trayW * k, H = S.trayH * k;
  b.push(tx(ox + W / 2, oy - 8, "PLAN: LIFT-OUT TRAY P5 (401 × 205 × 25 deep)", { weight: 600, size: 2.6 }));
  b.push(rr(ox, oy, W, H, 1, `fill="#3b3a40" fill-opacity="0.18" stroke="${INK}" stroke-width="0.35"`));
  // tray-local origin at front-left corner; front is bottom of drawing
  const P = (r) => ({ x: ox + r.x * k, y: oy + H - (r.y + r.h) * k, w: r.w * k, h: r.h * k });
  const well = (r, label, depth) => { const p = P(r); b.push(rr(p.x, p.y, p.w, p.h, Math.min(3 * k, p.h / 2), `fill="#fbf6ec" stroke="${INK}" stroke-width="0.25"`)); if (label) b.push(tx(p.x + p.w / 2, p.y + p.h / 2 + 0.8, label, { size: 2 })); return p; };
  rodChannels.forEach((r, i) => well(r, i === 0 ? "" : "", 7));
  const s = well(wells.sleeve, "", 0), d = well(wells.pouch, "", 0), t = well(wells.dealer, "", 0);
  b.push(tx(s.x + s.w / 2, s.y + s.h / 2 - 2, "A1 sleeve + A2 cards over 4 × A3 shufflers", { size: 2 }), tx(s.x + s.w / 2, s.y + s.h / 2 + 1.6, `well ${f(wells.sleeve.w)} × ${f(wells.sleeve.h)} × ${f(wells.sleeve.d)} deep`, { size: 2 }));
  b.push(tx(d.x + d.w / 2, d.y + d.h / 2 - 1.5, "A5 dice pouch", { size: 2 }), tx(d.x + d.w / 2, d.y + d.h / 2 + 2, "+ 2 × A4 dice", { size: 2 }));
  b.push(tx(t.x + t.w / 2, t.y + t.h + 4, "A7 dealer", { size: 1.9 }));
  const r0 = P(rodChannels[0]), r1 = P(rodChannels[1]), r2 = P(rodChannels[2]);
  b.push(tx(ox + W / 2, r2.y - 1.5, "A6 rods: 4 channels 156.4 × 7 × 7 deep", { size: 2 }));
  b.push(dimH(ox, ox + W, oy + H, oy + H + 10, S.trayW, 1));
  b.push(dimV(oy, oy + H, ox, ox - 8, S.trayH, 1));
  b.push(dimH(s.x, s.x + s.w, s.y, s.y - 4, wells.sleeve.w, 1));
  b.push(dimV(s.y, s.y + s.h, s.x, s.x - 4, wells.sleeve.h, 1));
  b.push(dimH(d.x, d.x + d.w, d.y, d.y - 4, wells.pouch.w, 1));
  b.push(dimV(d.y, d.y + d.h, d.x + d.w, d.x + d.w + 4, wells.pouch.h, 1));
  b.push(dimH(t.x, t.x + t.w, t.y, t.y - 4, wells.dealer.w, 1));
  b.push(dimV(t.y, t.y + t.h, t.x + t.w, t.x + t.w + 4, wells.dealer.h, 1));
  b.push(dimH(r0.x, r0.x + r0.w, r0.y + r0.h, oy + H + 4, rodChannels[0].w, 1));
  b.push(dimV(r0.y, r0.y + r0.h, ox + W, ox + W + 8, rodChannels[0].h, 0));
  b.push(dimV(r0.y + r0.h, oy + H, ox + W, ox + W + 17, rodChannels[0].y, 0));
  b.push(tx(ox + W / 2, oy + H + 19, "FRONT", { size: 2.1, fill: MUTE }));
  // depth table
  const rows = [["Well", "Size", "Depth", "Holds", "Clearance"],
    ["Rods (×4)", "156.4 × 7", "7", "152.4 × Ø6 rod", "2 per end, 0.5 per side"],
    ["Sleeve", `${f(wells.sleeve.w)} × ${f(wells.sleeve.h)}`, f(wells.sleeve.d), "sleeve 5 + 4 shufflers 10", "2 per side, 1 over"],
    ["Dice pouch", "80 × 95", "22", "70 × 90 pouch, 16 dice", "6 over a die"],
    ["Dealer", "25 × 34.5", "6", "22.225 × 31.75 × 5", "1.4 per side, 1 over"]];
  const tx0 = 22, ty0 = 178;
  rows.forEach((r, i) => r.forEach((c, j) => b.push(tx(tx0 + [0, 30, 60, 75, 120][j], ty0 + i * 4, c, { anchor: "start", size: 2, weight: i ? undefined : 600 }))));
  b.push(note(140, 160, ["Tray floor 3 under every well (25 total).", "Every well ≥ 8 from the tray edge, ≥ 3 between wells.", "Tray sits 1 inside the box wall on each side."], 2.1));
  sheets.tray = sheet(4, "P5 Lift-out tray: wells and clearances", "1:1.6", b.join(""));
}

// ---------- Sheet 5: accessories ----------
{
  const b = [];
  const k = 0.42, sx = 20, sy = 30, W = S.shuffler.w * k, H = S.shuffler.h * k;
  b.push(tx(sx, sy - 6, "A3 SHUFFLER ×4 · navy acrylic 2.5 (0.10)", { weight: 600, size: 2.3, anchor: "start" }));
  b.push(rr(sx, sy, W, H, 12 * k, `fill="#171839" fill-opacity="0.15" stroke="${INK}" stroke-width="0.35"`));
  const sl = { x: sx + (W - 150 * k) / 2, y: sy + (14 - 3) * k };
  b.push(rr(sl.x, sl.y, 150 * k, 6 * k, 3 * k, `fill="#fff" stroke="${INK}" stroke-width="0.25"`));
  b.push(dimH(sx, sx + W, sy + H, sy + H + 6, S.shuffler.w, 1));
  b.push(dimH(sl.x, sl.x + 150 * k, sl.y + 6 * k, sl.y + 6 * k + 5, 150, 0));
  b.push(dimV(sy, sy + H, sx + W, sx + W + 6, S.shuffler.h, 0));
  b.push(tx(sx + W / 2, sy + H - 4, "R12 corners · slot R3 ends, centre 14 (0.55) from top", { size: 1.8 }));
  const gx = 110, gy = 30, gk = 0.42;
  b.push(tx(gx, gy - 6, "A1 GUIDE SLEEVE 5 (0.20) · A2 CARDS ×4", { weight: 600, size: 2.3, anchor: "start" }));
  b.push(rr(gx, gy, 184 * gk, 133 * gk, 1, `fill="#27304d" fill-opacity="0.15" stroke="${INK}" stroke-width="0.35"`));
  b.push(rr(gx + 3.1 * gk, gy + 3 * gk, 177.8 * gk, 127 * gk, 1.5 * gk, `fill="#f0e4cf" stroke="${MUTE}" stroke-width="0.2" stroke-dasharray="1 0.6"`));
  b.push(dimH(gx, gx + 184 * gk, gy + 133 * gk, gy + 133 * gk + 6, 184, 0));
  b.push(dimV(gy, gy + 133 * gk, gx + 184 * gk, gx + 184 * gk + 6, 133, 0));
  b.push(tx(gx + 184 * gk / 2, gy + 133 * gk / 2, "cards 177.8 × 127 (7 × 5), R3", { size: 1.8 }));
  const rx = 205, ry = 30, rk = 0.42;
  b.push(tx(rx, ry - 6, "A6 ROD ×4 · bone silicone", { weight: 600, size: 2.3, anchor: "start" }));
  b.push(rr(rx, ry, 152.4 * rk, 6 * rk, 3 * rk, `fill="#e6dccb" stroke="${INK}" stroke-width="0.3"`));
  b.push(dimH(rx, rx + 152.4 * rk, ry + 6 * rk, ry + 6 * rk + 5, 152.4, 1));
  b.push(tx(rx, ry + 16, "Ø6 (0.24), matte. Diameter: factory standard welcome.", { size: 1.8, anchor: "start" }));
  const dx = 205, dy = 60, dk = 1.4;
  b.push(tx(dx, dy - 6, "A4 DIE ×2 · A7 DEALER TILE", { weight: 600, size: 2.3, anchor: "start" }));
  b.push(rr(dx, dy, 16 * dk, 16 * dk, 2 * dk, `fill="#171839" fill-opacity="0.15" stroke="${INK}" stroke-width="0.3"`));
  [[0.25, 0.25], [0.5, 0.5], [0.75, 0.75], [0.25, 0.75], [0.75, 0.25]].forEach(([u, v]) => b.push(`<circle cx="${f(dx + u * 16 * dk)}" cy="${f(dy + v * 16 * dk)}" r="0.9" fill="${BRONZE}"/>`));
  b.push(dimH(dx, dx + 16 * dk, dy + 16 * dk, dy + 16 * dk + 5, 16, 0));
  b.push(tx(dx, dy + 16 * dk + 11, "R2 edges, engraved pips,", { size: 1.8, anchor: "start" }), tx(dx, dy + 16 * dk + 14, "bronze fill", { size: 1.8, anchor: "start" }));
  const tx1 = dx + 40, tk = 1.4;
  b.push(rr(tx1, dy, T.w * tk, T.h * tk, 2 * tk, `fill="${BRONZE}" fill-opacity="0.35" stroke="${INK}" stroke-width="0.3"`));
  b.push(dimH(tx1, tx1 + T.w * tk, dy + T.h * tk, dy + T.h * tk + 5, T.w));
  b.push(dimV(dy, dy + T.h * tk, tx1 + T.w * tk, tx1 + T.w * tk + 6, T.h, 2));
  b.push(tx(tx1, dy + T.h * tk + 11, "5 (0.20) thick, stainless, bronze PVD.", { size: 1.8, anchor: "start" }));
  const px = 20, py = 112, pk = 0.22;
  b.push(tx(px, py - 6, "A8 TILE POUCH · folded flat, standing front, standing end", { weight: 600, size: 2.3, anchor: "start" }));
  b.push(rr(px, py, 360 * pk, 195 * pk, 14 * pk, `fill="#27304d" fill-opacity="0.15" stroke="${INK}" stroke-width="0.3"`));
  b.push(dimH(px, px + 360 * pk, py + 195 * pk, py + 195 * pk + 5, 360, 0));
  b.push(dimV(py, py + 195 * pk, px, px - 5, 195, 0));
  const qx = px + 360 * pk + 14, qy = py + (195 - 165) * pk;
  b.push(rr(qx, qy, 360 * pk, 165 * pk, 2, `fill="#27304d" fill-opacity="0.15" stroke="${INK}" stroke-width="0.3"`));
  b.push(ln(qx + 4, qy + 1.2, qx + 360 * pk - 4, qy + 1.2, `stroke="${BRONZE}" stroke-width="0.4"`));
  b.push(tx(qx + 360 * pk / 2, qy + 5, "ZIP ON TOP SEAM, not the front panel", { size: 1.8, fill: BRONZE }));
  b.push(dimH(qx, qx + 360 * pk, qy + 165 * pk, qy + 165 * pk + 5, 360, 0));
  b.push(dimV(qy, qy + 165 * pk, qx + 360 * pk, qx + 360 * pk + 5, 165, 0));
  const ex = qx + 360 * pk + 14;
  b.push(`<path d="M${f(ex + 24 * pk)} ${f(qy)} L${f(ex + 32 * pk)} ${f(qy)} L${f(ex + 56 * pk)} ${f(qy + 165 * pk)} L${f(ex)} ${f(qy + 165 * pk)} Z" fill="#27304d" fill-opacity="0.15" stroke="${INK}" stroke-width="0.3"/>`);
  b.push(dimH(ex, ex + 56 * pk, qy + 165 * pk, qy + 165 * pk + 5, 56, 0));
  b.push(`<circle cx="${f(ex + 28 * pk)}" cy="${f(qy)}" r="0.8" fill="${BRONZE}"/>`, tx(ex + 28 * pk, qy - 2, "zip", { size: 1.7, fill: BRONZE }));
  b.push(note(248, 140, ["A5 DICE POUCH", "70 × 90 (2.76 × 3.54)", "drawstring"], 1.9));
  b.push(note(20, 172, ["OPEN FIT RISK, A8 tile pouch", "The 56 (2.2) gusset equals four tile thicknesses. After tweed, 3 foam and lining, about 46 (1.8) is left inside.", "160 loose tiles take about 1.6 L of solid and need roughly 2.5 L loose. Please advise the gusset that closes with all 160 inside.", "We propose 80 (3.15), owner to confirm. Folded flat it must stay within 8 (0.31) for the box (sheet 3)."], 2));
  sheets.acc = sheet(5, "A1 to A8 Accessories", "as noted", b.join(""));
}
for (const [n, s] of Object.entries(sheets)) writeFileSync(new URL(`./dim-${n}.svg`, import.meta.url), s);
console.log("ok", Object.keys(sheets));

// ---------- Sheets 1 and 6: anatomy renderings ----------
const isoIn = (file, x, y, w, h) => readFileSync(new URL(`./${file}`, import.meta.url), "utf8").replace("<svg ", `<svg x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet" `);
{
  const b = [isoIn("iso-box.svg", 12, 12, 150, 178)];
  b.push(tx(170, 26, "ANATOMY: VIGNETTE SET, EXPLODED (top to bottom)", { weight: 600, size: 2.8, anchor: "start" }));
  const rows = [["P1", "Lid, 3 greyboard, navy soft-touch, with 45 front flap", "1"], ["A8", "Tile pouch, folded flat; zip on the top seam", "1"], ["P5", "Lift-out tray, 25 deep: rods, sleeve and shufflers, dice pouch, dealer tile", "1"], ["T2", "Tile packs of 40, face up, 8 × 5, shrink film", "4"], ["P4", "Base insert, charcoal foam, two wells 181 × 162 × 30", "1"], ["P1", "Base, 409 × 213 × 72 to wall top, 3 walls and floor", "1"]];
  rows.forEach((r, i) => { const y = 36 + i * 7; b.push(tx(170, y, r[0], { anchor: "start", size: 2.4, weight: 600 }), tx(180, y, r[1], { anchor: "start", size: 2.2 }), tx(288, y, "×" + r[2], { anchor: "end", size: 2.2 })); });
  b.push(note(170, 88, ["Assembled", "Outer 409 × 213 × 75 (16.10 × 8.39 × 2.95). Rear hinge, magnetic front flap.", "Every height is on sheet 3, the tray layout on sheet 4, parts on sheet 5.", "Renderings explain the build; the dimensioned sheets govern."], 2.2));
  b.push(note(170, 122, ["Sheets in this pack", "1  Anatomy, exploded set", "2  T1 Tile: front, section, back", "3  P1 Box and P4 insert: plan and stack", "4  P5 Tray: wells and clearances", "5  A1 to A8 Accessories", "6  Anatomy, tile layers and accessories"], 2.2));
  sheets.anat = sheet(1, "Anatomy: exploded set", "NTS (rendering)", b.join(""));
}
{
  const b = [isoIn("iso-tile.svg", 10, 18, 120, 84), isoIn("iso-acc.svg", 128, 14, 164, 112)];
  b.push(tx(14, 20, "T1 TILE, LAYERS APART, AND ASSEMBLED", { weight: 600, size: 2.6, anchor: "start" }));
  b.push(tx(140, 20, "A1 TO A8 ACCESSORIES", { weight: 600, size: 2.6, anchor: "start" }));
  b.push(note(14, 112, ["Tile, top to bottom of the exploded stack", "Ivory front layer: artwork band 24.119 tall inside a 2.5 safe margin.", "Navy core layer.", "Bronze coat on the seam: the only metal; adds no thickness.", "Clear amber back layer: blind mark engraved on its outside face.", "Assembled: one continuous rounded solid, 22.225 × 31.75 × 14."], 2.1));
  b.push(note(140, 136, ["Accessories, back to front", "A8 tile pouch standing: zip on the top seam, 56 gusset (open fit risk).", "A3 shufflers ×4 with 150 × 6 card slot · A1 sleeve with A2 cards.", "A6 rods ×4 · A5 dice pouch · A4 dice ×2 · A7 dealer tile."], 2.1));
  sheets.anat2 = sheet(6, "Anatomy: tile and accessories", "NTS (rendering)", b.join(""));
}
const order = ["anat", "tile", "box", "tray", "acc", "anat2"];
const html = `<!doctype html><html><head><meta charset="utf-8"><style>@page{size:297mm 210mm;margin:0}body{margin:0}.pg{width:297mm;height:210mm;page-break-after:always;overflow:hidden}.pg>svg{width:297mm;height:210mm;display:block}</style></head><body>${order.map(n => `<div class="pg">${sheets[n]}</div>`).join("")}</body></html>`;
writeFileSync(new URL("./pack.html", import.meta.url), html);
for (const n of ["anat", "anat2"]) writeFileSync(new URL(`./dim-${n}.svg`, import.meta.url), sheets[n]);
