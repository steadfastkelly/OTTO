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
5. Respect the game: the words say what OTTO adds and never imply mahjong, its tiles or its players lacked something. Any page or box copy that introduces the set credits the origin plainly: "Mahjong began in China in the 1800s. American Mahjong grew from it in the 1920s." Full rules: the brand guide's "Respect the game" section.
6. For the page: `node loops/checks/site_check.js --width 390` exits 0 and the reviewer confirms nothing wraps badly or is clipped.
7. The memory's "Works" list still holds.

## Scope

The target file only.

## Never

- Invent a price, date, quantity, review or supplier.
- Describe provisional packaging as final.
- Frame OTTO as fixing mahjong: no refresh, elevate, reimagine, modernize, reinvent, update, finally, at last, "not your grandmother's". Mid-century modern is our taste, not a rescue.
- Use Chinese culture as decoration: no brush lettering, lanterns, "ancient", "exotic" or "Oriental".
- Call the numeral tiles better, easier or cleaner than Chinese characters.
- Publish new public copy before paid Chinese American readers have reviewed it.
