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
  // 1. Statement
  const words = $$('#c-say .w');
  drive($('#c-say'), p => words.forEach((w, i) => w.classList.toggle('on', p > (i / words.length) * 0.85)));

  // 2. The turn. 72 frames: 0 front, 36 edge, 71 back. Scroll holds on each face, then turns.
  const turn = $('#c-turn'), cv = $('#c-turn canvas'), cx = cv.getContext('2d'), faces = $$('#c-turn .faces li');
  const N = 72, size = innerWidth <= 860 ? 960 : 1440, frames = new Array(N); let want = 0, shown = -1, fi2 = -1;
  const src = i => `renders/turn/${size}/f${String(i).padStart(3, '0')}.webp`;
  const draw = () => {
    let i = want; while (i > 0 && !(frames[i] && frames[i].complete && frames[i].naturalWidth)) i--;  // nearest loaded frame at or below
    const im = frames[i]; if (!im || !im.complete || i === shown && cv.dataset.w == cv.clientWidth) return;
    shown = i; const w = cv.width = cv.clientWidth * Math.min(2, devicePixelRatio), h = cv.height = cv.clientHeight * Math.min(2, devicePixelRatio); cv.dataset.w = cv.clientWidth;
    const iw = im.naturalWidth, ih = im.naturalHeight;
    if (h > w) {  // portrait: cover would blow the tile up, so show the frame wider than the screen, set high, over a ground continued from its own edges
      const k = w / iw * 1.6, dh = ih * k, y = h * 0.42 - dh / 2, g = { addColorStop() {} };
      cx.fillStyle = '#000'; cx.fillRect(0, 0, w, h); cx.drawImage(im, (w - iw * k) / 2, y, iw * k, dh);
      // blend the frame's bottom edge into the floor colour of its corners (#2c3242), which then runs to the bottom of the screen
      const y0 = y + dh * 0.7, y1 = y + dh; g.addColorStop(0, '#2c324200'); g.addColorStop(1, '#2c3242');
      const fade = cx.createLinearGradient(0, y0, 0, y1); fade.addColorStop(0, '#2c324200'); fade.addColorStop(1, '#2c3242');
      cx.fillStyle = fade; cx.fillRect(0, y0, w, y1 - y0 + 1); cx.fillStyle = '#2c3242'; cx.fillRect(0, y1, w, h - y1);
    } else { const k = Math.max(w / iw, h / ih); cx.drawImage(im, (w - iw * k) / 2, (h - ih * k) / 2, iw * k, ih * k); }
  };
  const load = i => { if (frames[i]) return; const im = new Image(); im.decoding = 'async'; im.onload = () => { if (i <= want) draw(); }; im.src = src(i); frames[i] = im; };
  new IntersectionObserver((es, o) => { if (!es.some(e => e.isIntersecting)) return; o.disconnect();
    [0, 36, 71].forEach(load); for (let i = 0; i < N; i++) load(i); }, { rootMargin: '150% 0px' }).observe(turn);
  const sm = t => t * t * (3 - 2 * t);
  // progress -> frame: hold front, turn to edge, hold edge, turn to back, hold back
  const map = p => p < .18 ? 0 : p < .4 ? 36 * sm(seg(p, .18, .4)) : p < .58 ? 36 : p < .8 ? 36 + 35 * sm(seg(p, .58, .8)) : 71;
  drive(turn, p => {
    want = Math.round(map(p)); load(want); draw();
    const f = p < .3 ? 0 : p < .7 ? 1 : 2;
    if (f !== fi2) { fi2 = f; faces.forEach((li, i) => li.classList.toggle('on', i === f)); }
  });
  addEventListener('resize', () => { shown = -1; draw(); });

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
  const dim = $('#c-set .dim'), rows = $$('#c-set .row'), board = $('#c-set .board'), ft = $('#c-set h2'), fp = $('#c-set .fam p'); let fi = -1;
  drive($('#c-set'), p => {
    const pan = Math.max(0, board.offsetWidth - innerWidth); // phones: the board is wider than the screen, so pan across it
    board.style.transform = `translateX(${-pan * p}px) scale(${1 + 0.08 * Math.sin(p * Math.PI)})`;
    const f = Math.min(fams.length - 1, Math.floor(p * fams.length));
    if (f === fi) return; fi = f;
    const t = fams[f][4], s = fams[f][5];
    dim.style.opacity = f ? 0.62 : 0; rows.forEach((r, i) => r.classList.toggle('up', i === f - 1));
    ft.textContent = t; fp.textContent = s;
  });

  // 6. Sideways gallery
  const track = $('#c-box .track');
  drive($('#c-box'), p => { const max = Math.max(0, track.scrollWidth - innerWidth); track.style.transform = `translateX(${-max * ease(p)}px)`; });

  // 7. The table: a slow push-in from overhead
  const disc = $('#c-table .disc'), copy = $('#c-table .tablecopy');
  drive($('#c-table'), p => {
    disc.style.transform = `scale(${0.86 + 0.2 * ease(seg(p, 0, 0.8))})`; // slow overhead push-in; owner found rotation dizzying
    const c = seg(p, 0.55, 0.75); copy.style.opacity = c; disc.style.setProperty('--scrim', c); copy.style.transform = `translateY(${16 - 16 * c}px)`;
  });

  // Lazy images inside pinned scenes change layout once loaded.
  addEventListener('load', () => window.ScrollTrigger && ScrollTrigger.refresh());
}
}
