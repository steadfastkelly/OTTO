// Warm pass loader (owner review, 2026-12-11): adds warm.css only with ?warm; grain stays off over the hero.
(() => {
  if (!/[?&]warm\b/.test(location.search)) return;
  const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = './warm.css'; document.head.appendChild(l);
  document.addEventListener('DOMContentLoaded', () => {
    const hero = document.getElementById('story');
    if (hero) new IntersectionObserver(([e]) => document.body.classList.toggle('past-hero', e.intersectionRatio < .25), { threshold: [0, .25, .5, 1] }).observe(hero);
  });
})();
