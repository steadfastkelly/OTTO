# Running and capturing the site

No build step. Serve the repo root and open `/vignette-v4/`.

```
python3 -m http.server 8002 --bind 127.0.0.1
node tools/qa/repro.cjs <outdir> 8002     # every [data-shot] canvas as PNG, plus render state and errors
node tools/qa/section.cjs <outdir>        # #presentation at 390, 360, 1440
node tools/qa/audit.cjs <outdir>          # viewport frames at 390/768/1440, contrast, headings, tab walk, weight
node docs/packaging/build.mjs             # rebuild the box diagram and run fit checks
node tools/build-artwork-registry.mjs     # rebuild the 60-design registry
```

Playwright 1.63 and Chromium are preinstalled in the cloud container. Do not reinstall.

## Traps
- Launch Chromium with `--enable-unsafe-swiftshader --use-angle=swiftshader --no-sandbox`. There is no GPU.
- Software rendering is slow. Screenshots can time out while product views draw: use long timeouts and catch failures.
- `scrollIntoViewIfNeeded` hangs on "element not stable" at 1440. Scroll with `element.scrollIntoView()` in `page.evaluate`.
- A canvas reports `data-rendered` = `true` or `error`; on error `data-error` holds the cause.
- Local timings prove nothing about phones. Chromium emulation is not native iOS.
- Packaging scenes use z-up. The packaging camera must set `camera.up.set(0,0,1)` and the key light must come from the front.
- Waitlist: `node tools/qa/waitlist.cjs <outdir> 8002` captures header and form at 390/360/768/1440 and tests empty, invalid, unwired, failed and successful submits. The one console 500 is the test's own fake failure.
- Reverse and materials: `node tools/qa/reverse.cjs <outdir> 8002 <tag> 0,0.5,0.9,1,1.4` captures the hero at those progress values at 1440 and 390 (values above 1 reach The Set).
