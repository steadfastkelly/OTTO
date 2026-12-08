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

  // 2. Macro zoom
  const frame = $('#c-macro .frame'), img = $('#c-macro img'), cap = $('#c-macro .cap');
  drive($('#c-macro'), p => {
    const z = ease(seg(p, 0, 0.6)), k = 1 - z;
    frame.style.clipPath = `inset(${k * 30}% ${k * 32}% ${k * 30}% ${k * 32}% round ${k * 14}px)`;
    img.style.transform = `scale(${1.25 - 0.25 * z + seg(p, 0.6, 1) * 0.06})`;
    const c = seg(p, 0.62, 0.8); cap.style.opacity = c; cap.style.transform = `translateY(${16 - 16 * c}px)`;
  });

  // 3. Layers
  const steps = $$('#c-layers li'), shots = $$('#c-layers .stack img'); let last = -1;
  drive($('#c-layers'), p => {
    const k = Math.min(steps.length - 1, Math.floor(p * steps.length));
    if (k === last) return; last = k;
    steps.forEach((s, i) => s.classList.toggle('on', i <= k));
    shots.forEach((s, i) => s.classList.toggle('on', i === k));
  });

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
    const c = seg(p, 0.55, 0.75); copy.style.opacity = c; copy.style.transform = `translateY(${16 - 16 * c}px)`;
  });

  // Lazy images inside pinned scenes change layout once loaded.
  addEventListener('load', () => window.ScrollTrigger && ScrollTrigger.refresh());
}
}
