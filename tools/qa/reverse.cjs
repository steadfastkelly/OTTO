// Captures the hero at chosen scroll progress values to review the clear reverse.
// node tools/qa/reverse.cjs <outdir> [port] [tag]
const { chromium } = require('playwright');
const out = process.argv[2], port = process.argv[3] || 8002, tag = process.argv[4] || 'a';
(async () => {
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--no-sandbox'] });
  for (const [w, h] of [[1440, 900], [390, 844]]) {
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    const errors = [];
    page.on('console', m => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(`http://127.0.0.1:${port}/vignette-v4/`, { waitUntil: 'load' });
    await page.waitForTimeout(7000);
    for (const p of (process.argv[5] || "0,0.5,0.7,0.9,1").split(",").map(Number)) {
      await page.evaluate(v => scrollTo(0, v * 2.8 * innerHeight), p);
      await page.waitForTimeout(2500);
      await page.screenshot({ path: `${out}/${tag}-${w}-p${p}.png`, timeout: 120000 }).catch(e => errors.push(e.message));
    }
    console.log(w, JSON.stringify(errors));
    await page.close();
  }
  await browser.close();
})();
