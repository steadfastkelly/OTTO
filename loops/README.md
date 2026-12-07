# Loops

A loop takes one large goal, works on it without the owner, and pushes one commit to `claude/bold-gauss-82b895` with the evidence. Ported from the owner's interlace repo on 2026-12-07.

**Use a loop for large, priority pieces only:** a whole section, the tile render, a full copy pass. A small fix is done directly; a loop costs about four agents a round.

## How it works

1. **Recipe:** the goal and its "Done when" checks (`loops/recipes/`).
2. **Roles:** planner plans, builder builds, reviewer checks cold without the builder's reasoning, scribe records what was learned (`.claude/agents/loop-*.md`).
3. **Rounds:** build, review, fix. Stops when every check passes with evidence, or at the round limit (3, at most 5).
4. **Memory:** `loops/memory/<recipe>.md` is read first and updated every round.
5. **End:** the loop hands back its evidence table. The session that started it looks at the captures, then makes one commit and pushes it to the working branch. Sub-agents cannot commit here. No pull request, no merge, no deploy.

## Run one

```
Workflow({ name: "loop", args: { recipe: "tile-render", goal: "...", target: "vignette-v4/product-details.js" } })
```

`rounds` sets the limit. `dryRun: true` checks the setup and changes nothing.

| Recipe | For | Knows it is done when |
|---|---|---|
| `page-build` | A section or several | Page check passes, screenshots reviewed at 390 then 1440, detector clean, facts traced |
| `tile-render` | Tile materials, light, performance | Hero frames and stills reviewed against the specification, locked values untouched |
| `copy` | Page words or factory documents | Text rules pass, every fact has a source, inches beside every measurement |

## Checks

- `node loops/checks/site_check.js`: overflow, script errors, failed stills, and screenshots in `loops/.out/`.
- `python3 loops/checks/text_rules.py --changed`: no em dashes, no retired wording, no placeholders.

A passing check means nothing is broken. It does not mean the page looks right. The reviewer opens the screenshots.

## Limits

- A loop stops and reports when it needs something only the owner has: a price, a supplier, a change to a locked value.
- It cannot test a real iPhone.
