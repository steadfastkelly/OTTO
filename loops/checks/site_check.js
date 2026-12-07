/* Page check for a loop's reviewer: no sideways scroll, no script errors, every 3D still rendered, and pictures to look at.

   Usage (from the repo root):
     node loops/checks/site_check.js                      # 390 then 1440: hero frames and every section
     node loops/checks/site_check.js --hero 0,0.55,0.9,1  # hero scroll positions to capture (default 0,0.55,1)
     node loops/checks/site_check.js --shots engraving,profile,reverse,family   # also capture these 3D stills alone
     node loops/checks/site_check.js --width 390          # one width only
     node loops/checks/site_check.js --shots gathering --after gathering   # after the stills, screenshot these sections again as <width>-<id>-after-<k>.png
     node loops/checks/site_check.js --root /tmp/head --out loops/.out/head   # serve another copy (an untouched HEAD export) and write there

   Each --shots still is saved twice: <width>-still-<name>.png is a screenshot of the element as laid out, and
   <width>-canvas-<name>.png is the canvas's own pixels (canvas.toDataURL). To prove a still is unchanged, cmp the
   canvas files of the working tree against the canvas files of a HEAD copy made in the same session. Screenshots
   shift by a sub-pixel row whenever a section above changes height, so they cannot be byte-compared.

   It serves the repo itself on a free port, so no server is needed. WebGL runs in software here and is slow.
   Screenshots go to loops/.out/ (ignored by git). Prints JSON; exits 1 if a width fails.
   Passing means nothing is broken. It does not mean the page looks right: open the screenshots. */
const path = require('path'), fs = require('fs'), http = require('http');
const { chromium } = require('playwright');
const argv = process.argv.slice(2);
const opt = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : d; };
const root = path.resolve(opt('root', process.cwd())), out = path.resolve(opt('out', path.join(process.cwd(), 'loops', '.out')));
fs.mkdirSync(out, { recursive: true });
const heroAt = opt('hero', '0,0.55,1').split(',').map(Number);
const shots = opt('shots', '').split(',').filter(Boolean);
const after = opt('after', '').split(',').filter(Boolean);
const widths = opt('width') ? [[+opt('width'), +opt('width') > 700 ? 900 : 844]] : [[390, 844], [1440, 900]];
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.svg': 'image/svg+xml', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg' };
const server = http.createServer((req, res) => {
  let file = path.join(root, decodeURIComponent(req.url.split('?')[0]));
  if (!file.startsWith(root)) { res.writeHead(403); return res.end(); }
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
  fs.readFile(file, (e, data) => { if (e) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream' }); res.end(data); });
});
const snap = (p, name) => p.screenshot({ path: path.join(out, name), timeout: 120000 });

server.listen(0, '127.0.0.1', async () => {
  const url = `http://127.0.0.1:${server.address().port}/vignette-v4/`;
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--no-sandbox'] });
  const report = { pass: true, widths: [] };
  for (const [w, h] of widths) {
    const p = await browser.newPage({ viewport: { width: w, height: h } });
    const errors = [], files = [];
    p.on('pageerror', e => errors.push(e.message));
    p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    // Stills render one at a time in a queue: log each data-rendered change so the report can give every still's own render time.
    await p.addInitScript(() => { window.__stills = []; new MutationObserver(list => { for (const m of list) if (m.target.dataset.shot) window.__stills.push([m.target.dataset.shot, m.target.dataset.rendered, performance.now()]); }).observe(document, { subtree: true, attributes: true, attributeFilter: ['data-rendered'] }); });
    try {
      await p.goto(url, { waitUntil: 'load' }); await p.waitForTimeout(6000);
      for (const v of heroAt) {
        await p.evaluate(x => scrollTo(0, x * 2.8 * innerHeight), v); await p.waitForTimeout(2500);
        files.push(`${w}-hero-p${v}.png`); await snap(p, files.at(-1));
      }
      const ids = await p.evaluate(() => [...document.querySelectorAll('main > section')].map(s => s.id).filter(i => i && i !== 'story'));
      for (const id of ids) {
        const screens = await p.evaluate(i => Math.min(3, Math.ceil(document.getElementById(i).getBoundingClientRect().height / innerHeight)), id);
        for (let k = 0; k < screens; k++) {
          await p.evaluate(([i, k]) => scrollTo(0, document.getElementById(i).getBoundingClientRect().top + scrollY + k * innerHeight), [id, k]);
          await p.waitForTimeout(2500); files.push(`${w}-${id}-${k}.png`); await snap(p, files.at(-1));
        }
      }
      for (const s of shots) {
        const found = await p.evaluate(n => { const c = document.querySelector(`[data-shot="${n}"]`); if (c) c.scrollIntoView({ block: 'center' }); return !!c; }, s);
        if (!found) { errors.push(`still "${s}" not found`); continue; }
        await p.waitForFunction(n => ['true', 'error'].includes(document.querySelector(`[data-shot="${n}"]`).dataset.rendered), s, { timeout: 200000 }).catch(() => errors.push(`still "${s}" did not render`));
        await p.waitForTimeout(800); files.push(`${w}-still-${s}.png`);
        await p.locator(`[data-shot="${s}"]`).screenshot({ path: path.join(out, files.at(-1)), timeout: 120000 });
        const png = await p.evaluate(n => document.querySelector(`[data-shot="${n}"]`).toDataURL('image/png'), s).catch(e => { errors.push(`still "${s}" canvas not readable: ${e.message.split('\n')[0]}`); return ''; });
        if (png) { files.push(`${w}-canvas-${s}.png`); fs.writeFileSync(path.join(out, files.at(-1)), Buffer.from(png.split(',')[1], 'base64')); }
      }
      // Section screenshots above are taken before the queued stills finish. These are taken after, so they show the section as a visitor ends up seeing it.
      for (const id of after) {
        const screens = await p.evaluate(i => { const s = document.getElementById(i); return s ? Math.min(3, Math.ceil(s.getBoundingClientRect().height / innerHeight)) : 0; }, id);
        if (!screens) errors.push(`section "${id}" not found`);
        for (let k = 0; k < screens; k++) {
          await p.evaluate(([i, k]) => scrollTo(0, document.getElementById(i).getBoundingClientRect().top + scrollY + k * innerHeight), [id, k]);
          await p.waitForTimeout(2500); files.push(`${w}-${id}-after-${k}.png`); await snap(p, files.at(-1));
        }
      }
      await p.evaluate(() => scrollTo(0, document.documentElement.scrollHeight)); await p.waitForTimeout(1500);
      files.push(`${w}-end.png`); await snap(p, files.at(-1));
    } catch (e) { errors.push('check stopped: ' + e.message.split('\n')[0]); }
    const state = await p.evaluate(() => ({ overflow: document.documentElement.scrollWidth - innerWidth, failedStills: [...document.querySelectorAll('.product-shot')].filter(c => c.dataset.rendered === 'error').map(c => c.dataset.shot), status: document.getElementById('status')?.textContent || '' })).catch(() => ({ overflow: -1, failedStills: [], status: 'page closed' }));
    const stillSeconds = {}; let free = 0; const queued = {};
    for (const [shot, value, t] of await p.evaluate(() => window.__stills || []).catch(() => [])) { if (value === 'loading') queued[shot] = t; else { stillSeconds[shot] = +((t - Math.max(queued[shot] ?? t, free)) / 1000).toFixed(1); free = t; } }
    const ok = state.overflow <= 0 && errors.length === 0 && state.failedStills.length === 0;
    if (!ok) report.pass = false;
    report.widths.push({ width: w, pass: ok, ...state, errors, stillSeconds, screenshots: files.map(f => path.relative(process.cwd(), path.join(out, f))) });
    await p.close();
  }
  await browser.close(); server.close();
  console.log(JSON.stringify(report, null, 2));
  process.exit(report.pass ? 0 : 1);
});
