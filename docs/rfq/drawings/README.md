# RFQ drawing pack, Rev B (11 Dec 2026)

Six A4 landscape sheets: two anatomy renderings (anatomy skill kit, MIT, vendored in `kit/`) and four dimensioned sheets. Every number comes from `spec.json`, which is the output of `docs/packaging/build.mjs` with four shufflers.

Rebuild: `node iso.mjs && node dims.mjs`, then print `pack.html` to PDF (A4 landscape, no margins).
Fit check: `node fit.mjs`. Two lines fail on purpose; they are the open fit risks (folded pouch thickness, standing pouch gusset).
