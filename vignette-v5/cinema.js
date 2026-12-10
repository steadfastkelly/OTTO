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
  const turn = $('#c-turn'), cv = $('#c-turn canvas'), cx = cv.getContext('2d'), faces = $$('#c-turn .faces li');
  const say = $('#c-turn .say'), words = $$('#c-turn .w');
  const N = 144, size = innerWidth <= 860 ? 960 : 1440, frames = new Array(N); let want = 0, dx = 1, dy = 0, fade = 0, fi2 = -1, key = '';
  const src = i => `renders/turn/${size}/f${String(i).padStart(3, '0')}.webp`;
  const draw = () => {
    let i = want; while (i > 0 && !(frames[i] && frames[i].complete && frames[i].naturalWidth)) i--;  // nearest loaded frame at or below
    const im = frames[i]; if (!im || !im.complete || !im.naturalWidth) return;
    const k2 = [i, dx.toFixed(4), dy.toFixed(4), fade.toFixed(3), cv.clientWidth, cv.clientHeight].join(); if (k2 === key) return; key = k2;
    const w = cv.width = cv.clientWidth * Math.min(2, devicePixelRatio), h = cv.height = cv.clientHeight * Math.min(2, devicePixelRatio);
    const iw = im.naturalWidth, ih = im.naturalHeight, portrait = h > w;
    const k = portrait ? w / iw * 1.6 : Math.max(w / iw, h / ih), dw = iw * k, dh = ih * k;
    const x = (w - dw) / 2 + dx * w, y = (portrait ? h * 0.42 - dh / 2 : (h - dh) / 2) + dy * h;
    cx.drawImage(im, x, y, dw, dh);  // transparent frames: the tile floats on the page background
    cv.style.opacity = 1 - fade;
  };
  const load = i => { if (frames[i]) return; const im = new Image(); im.decoding = 'async'; im.onload = () => { if (i <= want) { key = ''; draw(); } }; im.src = src(i); frames[i] = im; };
  new IntersectionObserver((es, o) => { if (!es.some(e => e.isIntersecting)) return; o.disconnect();
    [0, 72, 143].forEach(load); for (let i = 0; i < N; i++) load(i); }, { rootMargin: '150% 0px' }).observe(turn);
  const sm = t => t * t * (3 - 2 * t);
  // progress -> frame: front until .42, turn to edge, hold, turn to back, hold
  const map = p => p < .42 ? 0 : p < .58 ? 72 * sm(seg(p, .42, .58)) : p < .66 ? 72 : p < .82 ? 72 + 71 * sm(seg(p, .66, .82)) : 143;
  let box = null; const measure = () => { const t = say.style.transform; say.style.transform = 'none'; box = { w: say.offsetWidth, h: say.offsetHeight }; say.style.transform = t; };
  drive(turn, p => {
    words.forEach((w, i) => w.classList.toggle('on', p > (i / words.length) * 0.12));
    if (!box) measure();
    const W = innerWidth, H = say.parentElement.clientHeight, phone = W <= 860 || H > W, m = ease(seg(p, .14, .3));
    const s = 1 - (phone ? .45 : .38) * m;
    const x0 = (W - box.w) / 2, y0 = (H - box.h) / 2;
    const x1 = phone ? (W - box.w * s) / 2 : W * .06, y1 = phone ? H * .07 : H * .5 - box.h * s - 24;
    say.style.transform = `translate(${x0 + (x1 - x0) * m}px,${y0 + (y1 - y0) * m}px) scale(${s})`;
    dx = 1.05 * (1 - ease(seg(p, .16, .36)));                // slides in from the right
    dy = 0.08 * sm(seg(p, .93, 1)); fade = sm(seg(p, .93, 1));  // then settles down into the next section
    want = Math.round(map(p)); load(want); draw();
    say.style.opacity = 1 - fade;
    const f = p < .3 ? -1 : p < .5 ? 0 : p < .74 ? 1 : p < .95 ? 2 : -1;
    if (f !== fi2) { fi2 = f; faces.forEach((li, i) => li.classList.toggle('on', i === f)); }
  });
  addEventListener('resize', () => { box = null; key = ''; draw(); });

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
    [0, 0, 100, 100, 'Distinct by design.', 'Eight families of symbols, brought together in one consistent form.'],
    [3.6, 7.4, 92.8, 21.1, 'Craks and the Red Dragon.', 'Copper strokes, one to nine.'],
    [3.6, 28.8, 92.8, 21.1, 'Bams and the Green Dragon.', 'Forest green lines, counted at a glance.'],
    [3.6, 50.1, 92.8, 21.1, 'Dots and the Soap.', 'Navy circles, open and filled.'],
    [3.6, 71.3, 92.8, 21.1, 'Winds, Flowers and Jokers.', 'And one tile turned over to show its amber back.']];
  const rows = $$('#c-set .row'), board = $('#c-set .board'), ft = $('#c-set h2'), fp = $('#c-set .fam p'); let fi = -1;
  drive($('#c-set'), p => {
    const pan = Math.max(0, board.offsetWidth - innerWidth); // phones: the board is wider than the screen, so pan across it
    board.style.transform = `translateX(${-pan * p}px) scale(${1 + 0.08 * Math.sin(p * Math.PI)})`;
    const f = Math.min(fams.length - 1, Math.floor(p * fams.length));
    if (f === fi) return; fi = f;
    const t = fams[f][4], s = fams[f][5];
    board.classList.toggle('focus', f > 0); rows.forEach((r, i) => { r.classList.toggle('up', i === f - 1); r.classList.toggle('past', i < f - 1); });
    ft.textContent = t; fp.textContent = s;
  });

  // 6. The first impression: the unboxing film (180 transparent frames, 4:3 wide, 3:4 on phones). The box opens, every piece is laid out,
  //    and the camera rises to the whole flat lay. Then the detail and pour stills crossfade full-bleed.
  {
    const box = $('#c-box'), cv = $('#c-box canvas'), cx = cv.getContext('2d'), copy = $('#c-box .boxcopy'), beats = $$('#c-box .beats li');
    const tall = innerWidth <= 860 || innerHeight > innerWidth, N = 180, frames = new Array(N); let want = 0, key = '', bi = -2;
    const src = i => `renders/film/${tall ? 'tall' : 'wide'}/f${String(i).padStart(3, '0')}.webp`;
    const draw = () => {
      let i = want; while (i > 0 && !(frames[i] && frames[i].complete && frames[i].naturalWidth)) i--;
      const im = frames[i]; if (!im || !im.complete || !im.naturalWidth) return;
      const k2 = [i, cv.clientWidth, cv.clientHeight].join(); if (k2 === key) return; key = k2;
      const w = cv.width = cv.clientWidth * Math.min(2, devicePixelRatio), h = cv.height = cv.clientHeight * Math.min(2, devicePixelRatio);
      const iw = im.naturalWidth, ih = im.naturalHeight, portrait = h > w;
      const k = portrait ? Math.min(w / iw, h * .7 / ih) : Math.min(w * .8 / iw, h / ih), dw = iw * k, dh = ih * k;
      const x = portrait ? (w - dw) / 2 : w - dw, y = portrait ? h * .03 : (h - dh) / 2;  // wide: the film sits right of the words; phones: above them
      cx.drawImage(im, x, y, dw, dh);  // floats on the page background
      // feather the frame's edges so its faint ground light never shows a rectangle
      cx.globalCompositeOperation = 'destination-out'; const f = Math.min(dw, dh) * 0.14;
      for (const [x0, y0, x1, y1, rx, ry, rw, rh] of [[x, y, x, y + f, x, y, dw, f], [x, y + dh, x, y + dh - f, x, y + dh - f, dw, f], [x, y, x + f, y, x, y, f, dh], [x + dw, y, x + dw - f, y, x + dw - f, y, f, dh]]) {
        const g = cx.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, '#000'); g.addColorStop(1, '#0000'); cx.fillStyle = g; cx.fillRect(rx, ry, rw, rh); }
      cx.globalCompositeOperation = 'source-over';
    };
    const load = i => { if (frames[i]) return; const im = new Image(); im.decoding = 'async'; im.onload = () => { if (i <= want) { key = ''; draw(); } }; im.src = src(i); frames[i] = im; };
    new IntersectionObserver((es, o) => { if (!es.some(e => e.isIntersecting)) return; o.disconnect();
      [0, 60, 120, 179].forEach(load); for (let i = 0; i < N; i++) load(i); }, { rootMargin: '150% 0px' }).observe(box);
    drive(box, p => {
      want = Math.round(179 * seg(p, .04, .96)); load(want); draw();
      const c = 1 - seg(p, .04, .12); copy.style.opacity = c; copy.style.transform = `translateY(${-16 * (1 - c)}px)`;
      const b = p < .1 ? -1 : p < .2 ? 0 : p < .36 ? 1 : p < .86 ? 2 : 3;
      if (b !== bi) { bi = b; beats.forEach((li, i) => li.classList.toggle('on', i === b)); }
    });
    addEventListener('resize', () => { key = ''; draw(); });
    const figs = $$('#c-more figure');
    drive($('#c-more'), p => figs.forEach((f, i) => {
      const n = figs.length, a = i / n, z = n * (p - a);   // each still owns a third of the scroll, crossfading over the edges
      f.style.opacity = i === 0 ? 1 - seg(z, .85, 1) : seg(z, -.15, 0) * (i === n - 1 ? 1 : 1 - seg(z, .85, 1));
      f.querySelector('img').style.setProperty('--z', (1.06 - 0.06 * clamp(z)).toFixed(4));
    }));
  }

  // 7. The table is a plain full-width image at its own shape (owner, 2026-12-10): no pin, no push-in, nothing cropped.

  // Lazy images inside pinned scenes change layout once loaded.
  addEventListener('load', () => window.ScrollTrigger && ScrollTrigger.refresh());
}
}
