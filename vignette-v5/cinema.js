// Scroll choreography for the sections below the hero (cinema.css).
// Each scene maps its scroll progress 0..1 to styles. GSAP scrub smooths progress when present.
{
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = v => Math.min(1, Math.max(0, v)), seg = (p, a, b) => clamp((p - a) / (b - a)), ease = t => 1 - Math.pow(1 - t, 3);

function drive(scene, apply) {
  if (!scene) return;
  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    const state = { p: 0 };
    gsap.to(state, { p: 1, ease: 'none', onUpdate: () => apply(state.p),
      scrollTrigger: { trigger: scene, start: 'top top', end: 'bottom bottom', scrub: 0.6, invalidateOnRefresh: true } });
    apply(0);
  } else {
    const tick = () => { const r = scene.getBoundingClientRect(), d = scene.offsetHeight - innerHeight; apply(clamp(-r.top / (d || 1))); };
    addEventListener('scroll', tick, { passive: true }); addEventListener('resize', tick); tick();
  }
}

if (!reduced) {
  // 1+2. One stage. The statement lights up word by word, steps aside, then the tile slides in from the right
  // and turns: front, edge, back, each with a hold. 144 transparent frames: 0 front, 72 edge, 143 back.
  // Then the tile slides left and the bronze dealer tile slides in from the right and turns the same way (owner, 2026-12-10):
  // 120 frames, 0 mark face, 60 edge, 119 DEALER face. Phones: the tile leaves to the left and the dealer takes the centre.
  const turn = $('#c-turn'), faces = $$('#c-turn .faces li'), dcopy = $('#c-turn .dcopy');
  const say = $('#c-turn .say'), words = $$('#c-turn .w');
  const size = innerWidth <= 860 ? 1440 : 2160;  // three.js re-render (owner, 2026-12-14): 2160x1350 desktop, 1440x900 phone
  const seq = (cv, dir, N) => {   // a transparent frame sequence drawn on its own canvas, offset by dx/dy screen widths/heights
    const cx = cv.getContext('2d'), frames = new Array(N), o = { want: 0, dx: 1, dy: 0, fade: 0, key: '' };
    const src = i => `renders/${dir}/${size}/f${String(i).padStart(3, '0')}.webp`;
    o.draw = () => {
      let i = o.want; while (i > 0 && !(frames[i] && frames[i].complete && frames[i].naturalWidth)) i--;  // nearest loaded frame at or below
      const im = frames[i]; if (!im || !im.complete || !im.naturalWidth) return;
      const k2 = [i, o.dx.toFixed(4), o.dy.toFixed(4), o.fade.toFixed(3), cv.clientWidth, cv.clientHeight].join(); if (k2 === o.key) return; o.key = k2;
      const w = cv.width = cv.clientWidth * Math.min(2, devicePixelRatio), h = cv.height = cv.clientHeight * Math.min(2, devicePixelRatio);
      const iw = im.naturalWidth, ih = im.naturalHeight, portrait = h > w;
      const k = portrait ? w / iw * 2.25 : Math.max(w / iw, h / ih), dw = iw * k, dh = ih * k;
      const x = (w - dw) / 2 + o.dx * w, y = (portrait ? h * 0.47 - dh / 2 : (h - dh) / 2) + o.dy * h;
      cx.drawImage(im, x, y, dw, dh);  // transparent frames: the piece floats on the page background
      cv.style.opacity = 1 - o.fade;
    };
    o.load = i => { if (frames[i]) return; const im = new Image(); im.decoding = 'async'; im.onload = () => { if (i <= o.want) { o.key = ''; o.draw(); } }; im.src = src(i); frames[i] = im; };
    o.all = keys => { keys.forEach(o.load); for (let i = 0; i < N; i++) o.load(i); };
    return o;
  };
  const tile = seq($('#c-turn canvas:not(.dealer)'), 'turn', 144), dl = seq($('#c-turn canvas.dealer'), 'dealer', 120);
  new IntersectionObserver((es, o) => { if (!es.some(e => e.isIntersecting)) return; o.disconnect();
    tile.all([0, 72, 143]); dl.all([0, 60, 119]); }, { rootMargin: '150% 0px' }).observe(turn);
  const sm = t => t * t * (3 - 2 * t);
  // q is the old tile timeline (0..1 over the first 68% of the scene): front until .42, turn to edge, hold, turn to back, hold
  const map = q => q < .42 ? 0 : q < .58 ? 72 * sm(seg(q, .42, .58)) : q < .66 ? 72 : q < .82 ? 72 + 71 * sm(seg(q, .66, .82)) : 143;
  const dmap = p => p < .79 ? 0 : p < .85 ? 60 * sm(seg(p, .79, .85)) : p < .87 ? 60 : p < .93 ? 60 + 59 * sm(seg(p, .87, .93)) : 119;
  let box = null; const measure = () => { const t = say.style.transform; say.style.transform = 'none'; box = { w: say.offsetWidth, h: say.offsetHeight }; say.style.transform = t; };
  let shown = false, fi2 = -1;
  drive(turn, p => {
    const q = Math.min(1, p / .68);
    words.forEach((w, i) => w.classList.toggle('on', q > (i / words.length) * 0.12));
    if (!box) measure();
    const W = innerWidth, H = say.parentElement.clientHeight, phone = W <= 860 || H > W, m = ease(seg(q, .14, .3));
    const s = 1 - (phone ? .3 : .38) * m;
    const x0 = (W - box.w) / 2, y0 = (H - box.h) / 2;
    const x1 = phone ? (W - box.w * s) / 2 : W * .06, y1 = phone ? H * .05 : H * .5 - box.h * s - 24;
    say.style.transform = `translate(${x0 + (x1 - x0) * m}px,${y0 + (y1 - y0) * m}px) scale(${s})`;
    const out = ease(seg(p, .70, .80)), fade = sm(seg(p, .95, 1));   // the pair forms, then settles down into the next section
    tile.dx = 1.05 * (1 - ease(seg(q, .16, .36))) - (phone ? 1.1 : .2) * out;
    dl.dx = (phone ? 0 : .2) + 1.05 * (1 - out);
    tile.dy = dl.dy = 0.08 * fade; tile.fade = dl.fade = fade;
    tile.want = Math.round(map(q)); tile.load(tile.want); tile.draw();
    dl.want = Math.round(dmap(p)); dl.load(dl.want); dl.draw();
    say.style.opacity = (1 - fade) * (1 - sm(seg(p, .68, .74)));
    const f = q < .3 ? -1 : q < .5 ? 0 : q < .74 ? 1 : p < .70 ? 2 : -1;
    if (f !== fi2) { fi2 = f; faces.forEach((li, i) => li.classList.toggle('on', i === f)); }
    const d = p > .76 && p < .96; if (d !== shown) { shown = d; dcopy.classList.toggle('on', d); }
  });
  addEventListener('resize', () => { box = null; tile.key = dl.key = ''; tile.draw(); dl.draw(); });

  // 3. (layers list merged into the turn above)
  // 4. Numbers count up once
  const nums = $$('#c-nums b'); nums.forEach(b => b.textContent = '0');
  const io = new IntersectionObserver(es => { if (!es.some(e => e.isIntersecting)) return; io.disconnect();
    nums.forEach(b => { const to = +b.dataset.to, t0 = performance.now();
      const step = t => { const q = ease(Math.min(1, (t - t0) / 1400)); b.textContent = Math.round(to * q); if (q < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step); }); }, { threshold: 0.5 });
  io.observe($('#c-nums'));

  // 5. Families spotlight. Row bands measured on family-1600.webp (percent of the image).
  const fams = [
    [0, 0, 100, 100, 'Distinct by design. <span class="nyc">Now you can read every tile at a glance.</span>', 'Eight families of symbols, brought together in one consistent form.'],
    [3.6, 7.4, 92.8, 21.1, 'Craks and the Red Dragon.', 'Copper strokes, one to nine.'],
    [3.6, 28.8, 92.8, 21.1, 'Bams and the Green Dragon.', 'Forest green lines, counted at a glance.'],
    [3.6, 50.1, 92.8, 21.1, 'Dots and the Soap.', 'Navy circles, open and filled.'],
    [3.6, 71.3, 92.8, 21.1, 'Winds, Flowers and Jokers.', 'And one tile turned over to show its amber back.']];
  const rows = $$('#c-set .row'), board = $('#c-set .board'), ft = $('#c-set h2'), fp = $('#c-set .fam p'); let fi = -1;
  // Phones (Look A, owner 2026-12-17): the full grid first, then the camera dollies into each row and tracks along it,
  // left to right, so every tile reads at full size; it pulls back out to the whole set at the end.
  const phoneDolly = p => {
    board.style.transformOrigin = '0 0';
    const W = innerWidth, H = board.parentElement.clientHeight, bw = board.offsetWidth, L = board.offsetLeft, T = board.offsetTop;
    const S = 2.7, pad = W * .05;
    const rowY = r => rows[r].offsetTop + rows[r].offsetHeight / 2;
    const at = (r, u) => [ (pad - L) + ((W - pad - L - S * bw) - (pad - L)) * u, H * .36 - T - S * rowY(r), S ];
    const over = [0, 0, 1];
    const keys = [[0, over], [.17, over]];
    for (let r = 0; r < 4; r++) { const a = .2 + r * .2; keys.push([a + .02, at(r, 0)], [a + .16, at(r, 1)]); }
    keys[keys.length - 1][0] = .9; keys.push([.98, over], [1, over]);
    let i = 0; while (i < keys.length - 2 && p > keys[i + 1][0]) i++;
    const [p0, k0] = keys[i], [p1, k1] = keys[i + 1], t = sm(seg(p, p0, p1));
    const v = k0.map((x, j) => x + (k1[j] - x) * t);
    board.style.transform = `translate(${v[0]}px,${v[1]}px) scale(${v[2]})`;
  };
  drive($('#c-set'), p => {
    if (innerWidth <= 860) phoneDolly(p); else
    board.style.transform = `scale(${1 + 0.08 * Math.sin(p * Math.PI)})`;
    const f = Math.min(fams.length - 1, Math.floor(p * fams.length));
    if (f === fi) return; fi = f;
    const t = fams[f][4], s = fams[f][5];
    board.classList.toggle('focus', f > 0); rows.forEach((r, i) => { r.classList.toggle('up', i === f - 1); r.classList.toggle('past', i < f - 1); });
    ft.innerHTML = t; fp.textContent = s;
  });

  // 6. The first impression: the unboxing film (180 frames, 4:3 wide, 3:4 on phones). The box opens, every piece is laid out,
  //    and the camera rises to the whole flat lay. Delivered as one H.264 video (keyframe every 10 frames, composited on the
  //    #presentation background) and scrubbed by seeking, as Apple does; about a quarter of the weight of 180 stills
  //    (owner, 2026-12-13). If the video can't play, it falls back to the still frames.
  {
    const box = $('#c-box'), cv = $('#c-box canvas'), cx = cv.getContext('2d'), copy = $('#c-box .boxcopy'), beats = $$('#c-box .beats li');
    const tall = innerWidth <= 860 || innerHeight > innerWidth, N = 180, FPS = 30, frames = new Array(N); let want = 0, key = '', bi = -2;
    const src = i => `renders/film/${tall ? 'tall' : 'wide'}/f${String(i).padStart(3, '0')}.webp`;
    let vid = null, vReady = false, seeking = false, shown = -1, useStills = false;
    const place = (iw, ih) => {
      const w = cv.width = cv.clientWidth * Math.min(2, devicePixelRatio), h = cv.height = cv.clientHeight * Math.min(2, devicePixelRatio);
      const portrait = h > w;
      // phones: the film fills the width and sits centred in the space above the words (owner, 2026-12-11: no empty gap)
      const wt = $('#c-box .beats').getBoundingClientRect().top - cv.getBoundingClientRect().top;
      const avail = portrait ? Math.max(h * .5, Math.min(h, wt * h / cv.clientHeight)) : h;
      const k = portrait ? Math.min(w / iw, avail * .98 / ih) : Math.min(w * .8 / iw, h / ih), dw = iw * k, dh = ih * k;
      const x = portrait ? (w - dw) / 2 : w - dw, y = portrait ? (avail - dh) / 2 : (h - dh) / 2;  // wide: the film sits right of the words
      return [x, y, dw, dh];
    };
    const paint = (im, iw, ih) => {
      const [x, y, dw, dh] = place(iw, ih);
      cx.drawImage(im, x, y, dw, dh);  // floats on the page background
      // feather the frame's edges so its faint ground light never shows a rectangle
      cx.globalCompositeOperation = 'destination-out'; const f = Math.min(dw, dh) * 0.14;
      for (const [x0, y0, x1, y1, rx, ry, rw, rh] of [[x, y, x, y + f, x, y, dw, f], [x, y + dh, x, y + dh - f, x, y + dh - f, dw, f], [x, y, x + f, y, x, y, f, dh], [x + dw, y, x + dw - f, y, x + dw - f, y, f, dh]]) {
        const g = cx.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, '#000'); g.addColorStop(1, '#0000'); cx.fillStyle = g; cx.fillRect(rx, ry, rw, rh); }
      cx.globalCompositeOperation = 'source-over';
    };
    const drawStill = () => {
      let i = want; while (i > 0 && !(frames[i] && frames[i].complete && frames[i].naturalWidth)) i--;
      const im = frames[i]; if (!im || !im.complete || !im.naturalWidth) return;
      const k2 = [i, cv.clientWidth, cv.clientHeight].join(); if (k2 === key) return; key = k2;
      paint(im, im.naturalWidth, im.naturalHeight);
    };
    const seek = () => {  // one seek in flight; when it lands, chase the latest scroll position
      if (!vReady || seeking || want === shown) return;
      seeking = true; shown = want; vid.currentTime = (want + .5) / FPS;
    };
    const drawVid = () => { key = [shown, cv.clientWidth, cv.clientHeight].join(); paint(vid, vid.videoWidth, vid.videoHeight); };
    const draw = () => useStills ? drawStill() : (vReady && key !== [shown, cv.clientWidth, cv.clientHeight].join() && drawVid(), seek());
    const load = i => { if (frames[i]) return; const im = new Image(); im.decoding = 'async'; im.onload = () => { if (i <= want) { key = ''; draw(); } }; im.src = src(i); frames[i] = im; };
    const stills = () => { if (useStills) return; useStills = true; key = ''; for (let i = 0; i < N; i++) load(i); };
    const start = () => {
      // fetch the whole file first so seeking works everywhere (iOS won't buffer a muted video it isn't playing)
      fetch(`renders/film/${tall ? 'tall' : 'wide'}.mp4`).then(r => { if (!r.ok) throw 0; return r.blob(); }).then(b => {
        vid = document.createElement('video'); vid.muted = true; vid.playsInline = true; vid.preload = 'auto';
        vid.addEventListener('seeked', () => { seeking = false; drawVid(); seek(); });
        vid.addEventListener('loadeddata', () => { vReady = true; shown = -1; seek(); }, { once: true });
        vid.addEventListener('error', stills, { once: true });
        vid.src = URL.createObjectURL(b); vid.load();
      }).catch(stills);
    };
    new IntersectionObserver((es, o) => { if (!es.some(e => e.isIntersecting)) return; o.disconnect(); start(); }, { rootMargin: '150% 0px' }).observe(box);
    drive(box, p => {
      want = Math.round(179 * seg(p, .04, .96)); if (useStills) load(want); draw();
      const c = 1 - seg(p, .04, .12); copy.style.opacity = c; copy.style.transform = `translateY(${-16 * (1 - c)}px)`;
      const b = p < .1 ? -1 : p < .2 ? 0 : p < .36 ? 1 : p < .86 ? 2 : 3;
      if (b !== bi) { bi = b; beats.forEach((li, i) => li.classList.toggle('on', i === b)); }
    });
    addEventListener('resize', () => { key = ''; draw(); });
  }

  // 7. The table is a plain full-width image at its own shape (owner, 2026-12-10): no pin, no push-in, nothing cropped.
  // Phones (Look A, owner 2026-12-17): the scene opens close on the table, filling the screen, and pulls back
  // until the whole photo shows uncropped; then the words arrive.
  if (innerWidth <= 860) {
    const tb = $('#c-table'), im = $('#c-table .disc img'), tc = $('#c-table .tablecopy');
    drive(tb, p => {
      const fill = innerHeight / (innerWidth * .75), q = sm(seg(p, .05, .62));
      im.style.transform = `scale(${fill + (1 - fill) * q})`;
      const c = sm(seg(p, .6, .78)); tc.style.opacity = c; tc.style.transform = `translateY(${16 * (1 - c)}px)`;
    });
  }

  // Lazy images inside pinned scenes change layout once loaded.
  addEventListener('load', () => window.ScrollTrigger && ScrollTrigger.refresh());
}
}
