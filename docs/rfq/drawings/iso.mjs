// Isometric anatomy figures for the OTTO RFQ drawing pack, built with the anatomy kit.
import { writeFileSync, readFileSync } from "node:fs";
import * as k from "./kit/iso-kit.mjs";
const SPEC = JSON.parse(readFileSync(new URL("./spec.json", import.meta.url), "utf8"));
const { S, wells, rodChannels } = SPEC;
S.shuffler.count = 4; // RFQ and kit spec: four shufflers
wells.sleeve.d = S.sleeve.t + S.shuffler.count * S.shuffler.t + 1; // 16 mm
const T = { w: 22.225, h: 31.75, t: 14, layer: 14 / 3, r: 2 };
const out = {};
const Sd = (p, st) => k.solidSvg(p, st), L = (d, st) => k.lineSvg(d, st), D = (pts, st) => k.dotsSvg(pts, st);
const sortDraw = (items, P) => items.sort((a, b) => k.depthOf(a.at, P) - k.depthOf(b.at, P)).map(i => i.svg).join("");
const halo = (plan, z, P) => `<path class="iso-halo" d="${k.haloOf(plan, z, 0.1, P)}"/>`;

// ---------- Fig A: tile, exploded layers, face up ----------
{
  const W = 600, H = 420, GAP = 9;
  const plan = (x0) => ({ x: x0, y: 0, w: T.w, d: T.h, r: T.r });
  const ex = 0, as = 40; // exploded at x=0, assembled at x=40
  const zs = [0, T.layer + GAP + 1.4, 2 * T.layer + 2 * GAP + 1.4];
  const top = zs[2] + T.layer;
  const P = k.fitProjection([...k.boxCorners(plan(ex), 0, top), ...k.boxCorners(plan(as), 0, T.t)], W, H, { pad: 46, azimuth: 40 });
  const b = [];
  b.push(halo(plan(ex), 0, P), halo(plan(as), 0, P));
  // exploded: amber back (bottom), bronze coat, navy core, ivory front (top)
  const back = plan(ex);
  b.push(Sd(k.slabOf(back, zs[0], T.layer, P, 8, 1.6), { tone: "mid" }));
  b.push(L(k.planOutline(k.insetPlan(back, 4.0), zs[0] + T.layer, P), { tone: "faint" })); // mark area seen through
  const bz = zs[0] + T.layer + GAP / 2 + 0.2;
  b.push(Sd(k.slabOf(k.insetPlan(back, 0.3), bz, 0.5, P, 8), { tone: "hi", lit: true }));
  b.push(Sd(k.slabOf(back, zs[1], T.layer, P, 8, 0.4), { tone: "mid" }));
  const front = plan(ex);
  b.push(Sd(k.slabOf(front, zs[2], T.layer, P, 8, 1.6), { tone: "hi" }));
  // front face: flat area, safe area, artwork band 24.119 tall
  const zTop = zs[2] + T.layer;
  b.push(L(k.planOutline(k.insetPlan(front, 2), zTop, P), { tone: "faint" }));
  b.push(L(k.planOutline(k.insetPlan(front, 2.5), zTop, P), { tone: "lo" }));
  const m = (T.h - 24.119) / 2;
  b.push(L(k.lineOnTop([2.5, m], [T.w - 2.5, m], zTop, P) + k.lineOnTop([2.5, T.h - m], [T.w - 2.5, T.h - m], zTop, P), { tone: "mid" }));
  // assembled tile beside it
  const a = plan(as);
  b.push(Sd(k.slabOf(a, 0, T.layer, P, 8, 1.6), { tone: "mid" }));
  b.push(Sd(k.slabOf(a, T.layer, T.layer, P, 8), { tone: "mid", crease: "none" }));
  b.push(Sd(k.slabOf(a, 2 * T.layer, T.layer, P, 8, 1.6), { tone: "hi" }));
  b.push(L(k.ringSeam(k.ringOf(a), T.layer, P) + k.ringSeam(k.ringOf(a), 2 * T.layer, P), { tone: "lo" }));
  b.push(L(k.planOutline(k.insetPlan(a, 2.5), T.t, P), { tone: "lo" }));
  b.push(L(k.lineOnTop([as + 2.5, m], [as + T.w - 2.5, m], T.t, P) + k.lineOnTop([as + 2.5, T.h - m], [as + T.w - 2.5, T.h - m], T.t, P), { tone: "mid" }));
  out.tile = { P, svg: k.figureSvg({ width: W, height: H, standalone: "light", label: "Tile exploded into its three layers with the bronze coat, beside the assembled tile", body: b }) };
}

// ---------- Fig B: box, exploded ----------
{
  const W = 640, H = 760, G = 46;
  const ow = S.outerW, od = S.outerH, wall = S.wall;
  const outer = { x: 0, y: 0, w: ow, d: od, r: 2 };
  const inner = { x: wall, y: wall, w: S.innerW, d: S.innerH, r: 1 };
  let z = 0;
  const b = [];
  const zBase = 0, zFoam = S.wallTop + G, zPacks = zFoam + S.foamT + G, zTray = zPacks + 2 * S.packT + G, zPouch = zTray + S.trayD + G, zLid = zPouch + S.pouch.t + G;
  const P = k.fitProjection([...k.boxCorners(outer, 0, zLid + S.lid), ...k.boxCorners(outer, zLid + S.lid - S.flap, zLid)], W, H, { pad: 30, azimuth: 35 });
  b.push(halo(outer, 0, P));
  // base shell: floor, then walls in depth order
  b.push(Sd(k.slabOf(outer, 0, S.base, P, 6), { tone: "lo" }));
  const walls = [
    { x: 0, y: 0, w: ow, d: wall }, { x: 0, y: od - wall, w: ow, d: wall },
    { x: 0, y: wall, w: wall, d: od - 2 * wall }, { x: ow - wall, y: wall, w: wall, d: od - 2 * wall },
  ].map(p => ({ at: [p.x + p.w / 2, p.y + p.d / 2, 0], svg: Sd(k.slabOf({ ...p, r: 0.5 }, S.base, S.wallTop - S.base, P, 2), { tone: "mid" }) }));
  b.push(sortDraw(walls, P));
  // foam insert with two wells and rear notches
  const foam = { x: wall, y: wall, w: S.innerW, d: S.innerH, r: 1 };
  b.push(Sd(k.slabOf(foam, zFoam, S.foamT, P, 4), { tone: "lo" }));
  const zf = zFoam + S.foamT;
  const wellsXY = [0, 1].map(i => ({ x: wall + S.sideMargin + i * (S.wellW + S.divider), y: wall + S.frontMargin, w: S.wellW, d: S.wellH, r: 3 }));
  wellsXY.forEach(wp => {
    b.push(Sd(k.slabOf(wp, zf - 0.01, 0.02, P, 4), { tone: "faint", flat: true }));
    b.push(L(k.planOutline(k.insetPlan(wp, 1), zf, P), { tone: "faint" }));
    const n = { x: wp.x + wp.w / 2 - 12.5, y: wp.y + wp.d - 2, w: 25, d: S.notchR + 2, r: 6 };
    b.push(L(k.planOutline(n, zf, P), { tone: "faint" }));
  });
  // four tile packs, two per well, lifted out
  wellsXY.forEach(wp => {
    const pp = { x: wp.x + (wp.w - S.packW) / 2, y: wp.y + (wp.d - S.packH) / 2, w: S.packW, d: S.packH, r: 1.5 };
    for (let j = 0; j < 2; j++) {
      const zp = zPacks + j * (S.packT + 4);
      b.push(Sd(k.slabOf(pp, zp, S.packT, P, 4, 0.6), { tone: "hi", lit: j === 1 }));
      if (j === 1) {
        // tile grid on the top pack: 8 across, 5 deep
        let g = "";
        for (let c = 1; c < 8; c++) g += k.lineOnTop([pp.x + c * 22.225, pp.y + 0.6], [pp.x + c * 22.225, pp.y + pp.d - 0.6], zp + S.packT, P);
        for (let r = 1; r < 5; r++) g += k.lineOnTop([pp.x + 0.6, pp.y + r * 31.75], [pp.x + pp.w - 0.6, pp.y + r * 31.75], zp + S.packT, P);
        b.push(L(g, { tone: "lo" }));
      }
    }
  });
  // tray with cut-outs
  const tray = { x: wall + 1, y: wall + 1, w: S.trayW, d: S.trayH, r: 1.5 };
  b.push(Sd(k.slabOf(tray, zTray, S.trayD, P, 4, 0.8), { tone: "mid" }));
  const zt = zTray + S.trayD;
  const tw = (r) => ({ x: tray.x + r.x, y: tray.y + r.y, w: r.w, d: r.h, r: Math.min(3, r.h / 2) });
  [...rodChannels.map(tw), tw(wells.sleeve), tw(wells.pouch), tw(wells.dealer)].forEach(c => {
    b.push(Sd(k.slabOf(c, zt - 0.01, 0.02, P, 6), { tone: "faint", flat: true }));
    b.push(L(k.planOutline(c, zt, P, 6), { tone: "lo" }));
  });
  // pouch folded flat
  const pouch = { x: (ow - S.pouch.w) / 2, y: (od - S.pouch.h) / 2, w: S.pouch.w, d: S.pouch.h, r: 14 };
  b.push(Sd(k.slabOf(pouch, zPouch, S.pouch.t, P, 8, 1.6), { tone: "mid" }));
  // zip runs along the top seam, which lies on the rear long edge when the pouch is folded flat
  b.push(L(k.lineOnTop([pouch.x + 14, pouch.y + pouch.d - 1.2], [pouch.x + pouch.w - 14, pouch.y + pouch.d - 1.2], zPouch + S.pouch.t, P), { tone: "mid" }));
  // lid with front flap (front face is y = 0)
  const lid = { x: -1, y: -1, w: ow + 2, d: od + 2, r: 2 };
  b.push(Sd(k.slabOf({ x: -1, y: -1 - S.lid, w: ow + 2, d: S.lid, r: 0.5 }, zLid + S.lid - S.flap, S.flap, P, 2), { tone: "mid" }));
  b.push(Sd(k.slabOf(lid, zLid, S.lid, P, 6, 0.6), { tone: "mid" }));
  b.push(L(k.planOutline({ x: ow / 2 - 30, y: od / 2 - 12, w: 60, d: 24, r: 3 }, zLid + S.lid, P), { tone: "faint" }));
  out.box = { P, svg: k.figureSvg({ width: W, height: H, standalone: "light", label: "Box exploded: base shell, foam insert, four tile packs, accessory tray, folded pouch and lid with front flap", body: b }) };
}

// ---------- Fig C: accessories on the bench ----------
{
  const W = 640, H = 460;
  const tp = { x: 0, y: -120, w: 360, d: 56, r: 22 };
  const shuf = { x: 0, y: 0, w: S.shuffler.w, d: S.shuffler.h, r: 4 };
  const sleeve = { x: 196, y: 0, w: S.sleeve.w, d: S.sleeve.h, r: 2 };
  const rods = [0, 1, 2, 3].map(i => ({ x: 0, y: 150 + i * 12, w: S.rod.len, d: S.rod.dia, r: 3 }));
  const dpouch = { x: 175, y: 150, w: 70, d: 90, r: 18 };
  const dice = [{ x: 265, y: 160, w: 16, d: 16, r: 2 }, { x: 290, y: 168, w: 16, d: 16, r: 2 }];
  const dealer = { x: 330, y: 160, w: 22.225, d: 31.75, r: 2 };
  const P = k.fitProjection([...k.boxCorners({ x: 0, y: -120, w: 390, d: 370 }, 0, 0), ...k.boxCorners(tp, 0, 165)], W, H, { pad: 28, azimuth: 38 });
  const it = [];
  const add = (plan, z, svg) => it.push({ at: [plan.x + plan.w / 2, plan.y + plan.d / 2, z], svg });
  add(tp, 0, halo(tp, 0, P) + Sd(k.slabOf(tp, 0, 165, P, 12, 1.6), { tone: "mid" }) + L(k.lineOnTop([tp.x + 22, tp.y + tp.d / 2], [tp.x + tp.w - 22, tp.y + tp.d / 2], 165, P), { tone: "lo" }) + D([k.iso([tp.x + 40, tp.y + tp.d / 2, 165], P)], { size: 1.4, tone: "hi" }));
  let sh = "";
  for (let i = 0; i < 4; i++) sh += Sd(k.slabOf({ ...shuf, x: i * 3, y: i * 3 }, i * S.shuffler.t, S.shuffler.t, P, 8, 0.4), { tone: i === 3 ? "hi" : "mid" });
  sh += L(k.planOutline({ x: 9 + 20, y: 9 + S.shuffler.h - 22, w: S.shuffler.w - 40, d: 8, r: 4 }, 4 * S.shuffler.t, P), { tone: "lo" });
  add(shuf, 0, sh);
  add(sleeve, 0, Sd(k.slabOf(sleeve, 0, S.sleeve.t, P, 4, 0.6), { tone: "mid" }) + L(k.planOutline({ x: sleeve.x + (S.sleeve.w - 177.8) / 2, y: sleeve.y + (S.sleeve.h - 127) / 2, w: 177.8, d: 127, r: 1 }, S.sleeve.t, P), { tone: "lo" }));
  rods.forEach(r => add(r, 0, Sd(k.slabOf(r, 0, S.rod.dia, P, 8, 1.6), { tone: "hi" })));
  add(dpouch, 0, Sd(k.slabOf(dpouch, 0, 14, P, 10, 1.6), { tone: "mid" }) + L(k.ring(dpouch.x + 35, dpouch.y + 20, 7, 14, P, 24), { tone: "lo" }));
  dice.forEach(d => add(d, 0, Sd(k.slabOf(d, 0, 16, P, 6, 1.5), { tone: "hi" }) + D([[0.25, 0.25], [0.5, 0.5], [0.75, 0.75], [0.25, 0.75], [0.75, 0.25]].map(([u, v]) => k.iso([d.x + u * 16, d.y + v * 16, 16], P)), { size: 0.9, tone: "hi" })));
  add(dealer, 0, Sd(k.slabOf(dealer, 0, S.dealer.t, P, 8, 1), { tone: "hi", lit: true }) + L(k.planOutline(k.insetPlan(dealer, 4), S.dealer.t, P), { tone: "lo" }));
  out.acc = { P, svg: k.figureSvg({ width: W, height: H, standalone: "light", label: "Accessories: standing tile pouch, four shufflers, guide sleeve with card, four rods, dice pouch, two dice and dealer tile", body: sortDraw(it, P) }) };
}
for (const [n, f] of Object.entries(out)) writeFileSync(new URL(`./iso-${n}.svg`, import.meta.url), f.svg);
console.log("ok", Object.keys(out));
