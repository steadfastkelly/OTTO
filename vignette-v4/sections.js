// Motion for the sections below the hero (owner, 2026-12-08). One idea per section:
// headlines rise once, intro text lights word by word with scroll, the highlights strip swipes,
// the flat lay pans while pinned, the numbers count up, bento renders open, the table scene settles.
// Everything degrades to static, readable content without GSAP or with reduced motion.
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const gsap = window.gsap, ST = window.ScrollTrigger;
const $$ = (q, r = document) => [...r.querySelectorAll(q)];

// Headlines: wrap once, rise when a third of the screen in.
for (const h of $$('.rise')) h.innerHTML = `<span class="line"><span>${h.innerHTML}</span></span>`;
const seen = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }, { rootMargin: '0px 0px -25% 0px' });
$$('.rise').forEach(h => still ? h.classList.add('in') : seen.observe(h));

// Intro text lights up word by word as it crosses the middle of the screen.
if (!still && gsap && ST) {
  gsap.registerPlugin(ST);
  for (const p of $$('.lit')) {
    p.innerHTML = p.textContent.trim().split(/\s+/).map(w => `<span class="w">${w}</span>`).join(' ');
    const words = $$('.w', p);
    ST.create({ trigger: p, start: 'top 82%', end: 'bottom 48%', scrub: true, onUpdate: s => { const n = Math.round(s.progress * words.length); words.forEach((w, i) => { w.style.opacity = i < n ? 1 : ''; }); } });
  }
}

// Highlights strip: arrows, dots, and the card in view eases out of a slow push-in.
{
  const track = document.getElementById('hl-track');
  if (track) {
    const cards = $$('.hl-card', track), dots = track.parentElement.querySelector('.hl-dots');
    dots.innerHTML = cards.map(() => '<i></i>').join('');
    const pips = $$('i', dots), [prev, next] = $$('.hl-btn', track.parentElement);
    let at = 0;
    const mark = i => { at = i; pips.forEach((d, k) => d.classList.toggle('on', k === i)); prev.disabled = i === 0; next.disabled = i === cards.length - 1; };
    const io = new IntersectionObserver(es => { for (const e of es) { e.target.classList.toggle('on', e.isIntersecting); if (e.isIntersecting) mark(cards.indexOf(e.target)); } }, { root: track, threshold: .6 });
    cards.forEach(c => io.observe(c));
    for (const b of [prev, next]) b.addEventListener('click', () => { const c = cards[Math.max(0, Math.min(cards.length - 1, at + +b.dataset.dir))]; track.scrollTo({ left: c.offsetLeft - track.offsetLeft - parseFloat(getComputedStyle(track).paddingLeft), behavior: still ? 'auto' : 'smooth' }); });
    mark(0);
  }
}

// By the numbers: count up once.
{
  const nums = $$('.stat[data-count]');
  const io = new IntersectionObserver(es => {
    for (const e of es) {
      if (!e.isIntersecting) continue; io.unobserve(e.target);
      const el = e.target, end = +el.dataset.count, t0 = performance.now(), dur = 1400;
      if (still) continue;
      const tick = t => { const k = Math.min(1, (t - t0) / dur), v = 1 - Math.pow(1 - k, 4); el.textContent = String(Math.round(end * v)); if (k < 1) requestAnimationFrame(tick); };
      el.textContent = '0'; requestAnimationFrame(tick);
    }
  }, { threshold: .6 });
  nums.forEach(n => io.observe(n));
}

if (!still && gsap && ST) {
  // The set: while pinned, the flat lay slides from its first column to its last.
  const move = document.querySelector('.pan-move'), pan = document.querySelector('.pan');
  // Phone: the lay is wider than the screen, so it pans. Desktop: it starts close on the Craks and pulls back to the whole lay.
  if (move && pan) gsap.matchMedia().add({ phone: '(max-width:700px)', wide: '(min-width:701px)' }, c => {
    const st = { trigger: pan, start: 'top top', end: 'bottom bottom', scrub: .6, invalidateOnRefresh: true };
    if (c.conditions.phone) gsap.to(move, { x: () => -Math.max(0, move.scrollWidth - innerWidth * .94), ease: 'none', scrollTrigger: st });
    else gsap.fromTo(move, { scale: 2.4, x: 0, y: 0 }, { scale: 1, ease: 'power1.inOut', scrollTrigger: st });
  });
  // The opening film: 48 Blender frames of the lid swinging on its rear hinge, played by scroll while the frame holds still.
  // Without motion or GSAP the markup's last frame (box open) stays as a still.
  const film = document.getElementById('film');
  if (film) {
    const img = film.querySelector('img'), last = 47, size = matchMedia('(max-width:700px)').matches ? 800 : 1600;
    const url = i => `renders/opening/f${String(i).padStart(2, '0')}-${size}.webp`, ready = [];
    const show = i => { let k = i; while (k > 0 && !ready[k]) k--; if (ready[k] && img.dataset.at !== String(k)) { img.src = url(k); img.dataset.at = k; } };
    let want = 0;
    const load = () => { for (let i = 0; i <= last; i++) { const im = new Image(); im.src = url(i); im.decode().then(() => { ready[i] = true; show(want); }, () => {}); } };
    film.classList.add('on'); img.removeAttribute('srcset'); img.src = url(0); img.dataset.at = 0;
    new IntersectionObserver((es, io) => { if (es[0].isIntersecting) { io.disconnect(); load(); } }, { rootMargin: '100% 0px' }).observe(film);
    ST.create({ trigger: film, start: 'top top', end: 'bottom bottom', onUpdate: s => { want = Math.round(s.progress * last); show(want); } });
  }
  // Bento: each render opens from a smaller frame and settles.
  for (const f of $$('.unveil')) {
    const box = f.querySelector('.b-media') || f, img = f.querySelector('img');
    gsap.fromTo(box, { clipPath: 'inset(6% 6% 6% 6% round 20px)' }, { clipPath: 'inset(0% 0% 0% 0% round 20px)', ease: 'none', scrollTrigger: { trigger: f, start: 'top 95%', end: 'top 50%', scrub: .5 } });
    gsap.fromTo(img, { scale: 1.16 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: f, start: 'top 95%', end: 'bottom 40%', scrub: .5 } });
  }
  // The table: the scene settles from a slow push-in as the copy rises over it.
  const scene = document.querySelector('.scene'), sImg = document.querySelector('.scene-img img');
  if (scene && sImg) gsap.fromTo(sImg, { scale: 1.14 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: scene, start: 'top bottom', end: 'bottom bottom', scrub: .6 } });
  // Images load lazily and change heights; measure again once they have.
  addEventListener('load', () => ST.refresh());
  for (const im of $$('main img[loading="lazy"]')) if (!im.complete) im.addEventListener('load', () => ST.refresh(), { once: true });
}

// Footer: draw a wind to find your seat. The four approved wind tiles from the artwork registry, shuffled face down.
{
  const tiles = $$('.seat-tile'), out = document.getElementById('seat-result'), again = document.querySelector('.seat-again');
  const say = { East: 'East. You roll the dice and deal first.', South: "South. You sit at East's right.", West: 'West. You sit across from East.', North: "North. You sit at East's left." };
  const yr = document.getElementById('f-year'); if (yr) yr.textContent = new Date().getFullYear();
  let deal = [], faces = null;
  const shuffle = () => {
    deal = Object.keys(say).sort(() => Math.random() - .5);
    tiles.forEach((t, i) => { t.classList.remove('up', 'out'); t.disabled = false; const im = t.querySelector('img'); im.src = faces[deal[i]]; im.alt = ''; });
    out.textContent = ''; again.hidden = true;
  };
  const load = async () => {
    const { artworkPacked } = await import('./artwork-registry.js');
    const bytes = Uint8Array.from(atob(artworkPacked), c => c.charCodeAt(0));
    const art = JSON.parse(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).text());
    faces = Object.fromEntries(Object.keys(say).map(k => [k, 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(art[k + 'Wind'])]));
    shuffle();
  };
  tiles.forEach((t, i) => t.addEventListener('click', () => {
    if (!faces) return;
    t.classList.add('up'); t.querySelector('img').alt = deal[i] + ' Wind';
    tiles.forEach(o => { o.disabled = true; if (o !== t) o.classList.add('out'); });
    out.textContent = say[deal[i]]; again.hidden = false;
  }));
  again?.addEventListener('click', () => { shuffle(); tiles[0].focus(); });
  if (tiles.length) new IntersectionObserver((e, o) => { if (e.some(x => x.isIntersecting)) { o.disconnect(); load(); } }, { rootMargin: '600px' }).observe(tiles[0]);
}
