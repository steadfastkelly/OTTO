// Captures the header link and waitlist form, and exercises empty, invalid, unwired, success and failure submits.
// node tools/qa/waitlist.cjs <outdir> [port]
const { chromium } = require('playwright');
const out = process.argv[2], port = process.argv[3] || 8002;
(async () => {
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--no-sandbox'] });
  const report = {};
  for (const [w, h] of [[390, 844], [360, 740], [768, 1024], [1440, 900]]) {
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    const errors = [];
    page.on('console', m => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(`http://127.0.0.1:${port}/vignette-v4/`, { waitUntil: 'load' });
    await page.waitForTimeout(6000);
    await page.screenshot({ path: `${out}/hero-${w}.png`, timeout: 120000 }).catch(e => errors.push('shot ' + e.message));
    const r = report[w] = await page.evaluate(() => {
      const box = s => { const b = document.querySelector(s).getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom].map(Math.round); };
      return { link: box('header nav a'), tag: box('header nav > span'), logo: box('#logo'), overflow: document.documentElement.scrollWidth - innerWidth };
    });
    r.linkOnTop = await page.evaluate(() => { const a = document.querySelector('header nav a'), b = a.getBoundingClientRect(); const hit = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); const ok = a.contains(hit); a.click(); return ok; });
    await page.waitForTimeout(1500);
    r.afterClick = await page.evaluate(() => Math.round(document.getElementById('waitlist').getBoundingClientRect().top));
    const status = () => page.textContent('#waitlist-status');
    const submit = () => page.evaluate(() => document.getElementById('waitlist').requestSubmit());
    await submit(); r.empty = await status();
    await page.fill('#waitlist-email', 'nope'); await submit(); r.invalid = await status();
    await page.fill('#waitlist-email', 'guest@example.com'); await submit(); r.unwired = await status();
    await page.screenshot({ path: `${out}/form-${w}.png`, timeout: 120000 }).catch(e => errors.push('shot ' + e.message));
    await page.route('**/fake-ok', route => route.fulfill({ status: 200, body: '{}' }));
    await page.route('**/fake-bad', route => route.fulfill({ status: 500, body: '{}' }));
    await page.evaluate(() => { document.getElementById('waitlist').dataset.endpoint = '/fake-bad'; });
    await submit(); await page.waitForTimeout(400); r.fail = await status();
    await page.evaluate(() => { document.getElementById('waitlist').dataset.endpoint = '/fake-ok'; });
    await submit(); await page.waitForTimeout(400); r.ok = await status();
    r.sizes = await page.evaluate(() => ['#waitlist-email', '#waitlist button'].map(s => { const b = document.querySelector(s).getBoundingClientRect(); return [Math.round(b.width), Math.round(b.height)]; }));
    r.errors = errors;
    await page.close();
  }
  console.log(JSON.stringify(report, null, 1));
  await browser.close();
})();
