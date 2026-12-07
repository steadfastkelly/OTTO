# Loop: copy

Write or tighten the words on the Vignette page or in a document for a factory.

- **mode:** build
- **rounds:** 2

## Give it

- **goal:** what the words must do. "Rewrite section 05 so a first-time visitor knows what is in the box."
- **target:** the file.

## Done when

1. `python3 loops/checks/text_rules.py --changed` passes.
2. Every fact traces to `CLAUDE.md`, the tile specification, `docs/packaging/` or `memory/decisions.md`. The reviewer cites the source line for each number.
3. Every measurement has inches beside it.
4. Short sentences, plain words, no praise words ("premium", "luxurious", "elevated", "crafted").
5. For the page: `node loops/checks/site_check.js --width 390` exits 0 and the reviewer confirms nothing wraps badly or is clipped.
6. The memory's "Works" list still holds.

## Scope

The target file only.

## Never

- Invent a price, date, quantity, review or supplier.
- Describe provisional packaging as final.
