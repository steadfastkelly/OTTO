// Warm pass loader and the opt-in record crackle (synthesised, so no audio file and no licence): surface hiss plus random needle pops.
(() => {
  if (!/[?&]warm\b/.test(location.search)) return;
  const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = './warm.css'; document.head.appendChild(l);
  const b = document.createElement('button'); b.id = 'crackle'; b.type = 'button'; b.textContent = 'Sound off'; b.setAttribute('aria-pressed', 'false');
  document.addEventListener('DOMContentLoaded', () => { document.body.appendChild(b);
    const hero = document.getElementById('story');
    if (hero) new IntersectionObserver(([e]) => document.body.classList.toggle('past-hero', e.intersectionRatio < .25), { threshold: [0, .25, .5, 1] }).observe(hero); });
  let ctx, gain;
  const start = () => {
    ctx = new AudioContext(); gain = ctx.createGain(); gain.gain.value = 0; gain.connect(ctx.destination);
    const len = ctx.sampleRate * 4, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    let lp = 0;
    for (let i = 0; i < len; i++) {
      lp = lp * .97 + (Math.random() * 2 - 1) * .03; d[i] = lp * .35;                       // low surface rumble and hiss
      if (Math.random() < 1 / 2600) { const a = (Math.random() * .6 + .2) * (Math.random() < .5 ? -1 : 1);   // pops and ticks
        for (let k = 0; k < 40 && i + k < len; k++) d[i + k] += a * Math.exp(-k / 6) * (k % 2 ? -1 : 1); }
    }
    const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
    const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 180;
    const lpf = ctx.createBiquadFilter(); lpf.type = 'lowpass'; lpf.frequency.value = 5200;
    src.connect(hp).connect(lpf).connect(gain); src.start();
  };
  b.addEventListener('click', () => {
    const on = b.getAttribute('aria-pressed') !== 'true';
    if (!ctx) start();
    gain.gain.setTargetAtTime(on ? .5 : 0, ctx.currentTime, .4);
    b.setAttribute('aria-pressed', on); b.textContent = on ? 'Sound on' : 'Sound off';
  });
})();
