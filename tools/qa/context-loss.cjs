// Forces a WebGL context loss and restore at phone size and reports whether the page recovers.
// node tools/qa/context-loss.cjs <outdir>
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  const errors = []; p.on('pageerror', e => errors.push(e.message));
  await p.goto('http://127.0.0.1:8002/vignette-v4/', { waitUntil: 'load' }); await p.waitForTimeout(6000);
  await p.evaluate(() => { window.__marker = 1; const c = document.querySelector('#view canvas'); window.__ext = c.getContext('webgl2').getExtension('WEBGL_lose_context'); window.__ext.loseContext(); });
  await p.waitForTimeout(800);
  const lost = await p.textContent('#status');
  await p.evaluate(() => window.__ext.restoreContext());
  await p.waitForTimeout(8000);
  const reloaded = await p.evaluate(() => window.__marker === undefined);
  const status = await p.textContent('#status');
  await p.screenshot({ path: (process.argv[2] || '.') + '/context-loss.png', timeout: 120000 });
  console.log(JSON.stringify({ lost, reloaded, status, errors }));
  await b.close();
})();
