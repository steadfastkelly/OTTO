#!/usr/bin/env python3
"""The repo's text rules as a check a loop's reviewer can run. A mirror, not a grader of taste.

Usage:
  python3 loops/checks/text_rules.py FILE_OR_DIR [...]       # check these
  python3 loops/checks/text_rules.py --changed               # check files changed since the last commit

Rules:
  project text      no em dashes in vignette-v4/, docs/, loops/, memory/ and tools/
                    (CLAUDE.md, handoff/ and the old vignette folders are the owner's source text and are skipped)
  the public pages  vignette-v4/ and vignette-v5/index.html visible text: no retired "warm clear" wording,
                    no [bracket] placeholders, no "lorem ipsum", and no wording that frames OTTO as
                    fixing mahjong or uses the culture as decoration (brand guide, "Respect the game")

Prints JSON and exits 1 if anything fails.
"""
import html, json, os, re, subprocess, sys

EM = chr(0x2014)   # the em dash, written as a code point so this file passes its own check

ROOT = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip() or os.getcwd()
TEXT = (".md", ".html", ".css", ".js", ".json", ".py", ".csv", ".txt", ".svg")
PUBLIC = re.compile(r"^vignette-v[45]/index\.html$")
CHECKED = re.compile(r"^(vignette-v4|vignette-v5|docs|loops|memory|tools)/")
WORDS = [("retired wording, the back is amber", r"(?i)warm clear"), ("placeholder text", r"(?i)lorem ipsum"),
         ("frames OTTO as fixing the game", r"(?i)\b(refresh\w*|elevat\w*|reimagin\w*|moderni[sz]\w*|reinvent\w*|finally|at last|grandm\w*'s)\b"),
         ("uses the culture as decoration", r"(?i)\b(oriental|exotic|ancient)\b")]
BRACKET = re.compile(r"\[[A-Za-z][^\]\n]{2,60}\]")


def visible_lines(src):
    """Visible text of an HTML page, line by line: scripts, styles, comments and tags removed, attributes ignored."""
    src = re.sub(r"<(script|style)\b.*?</\1>", lambda m: "\n" * m.group(0).count("\n"), src, flags=re.S | re.I)
    src = re.sub(r"<!--.*?-->", lambda m: "\n" * m.group(0).count("\n"), src, flags=re.S)
    src = re.sub(r"<[^>]*>", lambda m: "\n" * m.group(0).count("\n"), src, flags=re.S)
    return html.unescape(src).split("\n")


def files_from(args):
    if args == ["--changed"]:
        base = "HEAD"
        out = subprocess.run(["git", "diff", "--name-only", base], capture_output=True, text=True, cwd=ROOT).stdout.split()
        out += subprocess.run(["git", "ls-files", "--others", "--exclude-standard"], capture_output=True, text=True, cwd=ROOT).stdout.split()
        return [os.path.join(ROOT, f) for f in out if os.path.exists(os.path.join(ROOT, f))]
    found = []
    for a in args:
        if os.path.isdir(a):
            for d, _, fs in os.walk(a):
                if "/.git" in d or "node_modules" in d: continue
                found += [os.path.join(d, f) for f in fs]
        elif os.path.exists(a):
            found.append(a)
    return found


def main():
    files = [f for f in files_from(sys.argv[1:]) if f.endswith(TEXT)]
    bad = []
    for f in files:
        rel = os.path.relpath(os.path.abspath(f), ROOT)
        if not CHECKED.match(rel): continue
        try: src = open(f, encoding="utf-8").read()
        except (UnicodeDecodeError, OSError): continue
        for i, line in enumerate(src.split("\n"), 1):
            if EM in line:
                bad.append({"file": rel, "line": i, "rule": "em dash", "text": line.strip()[:120]})
        if PUBLIC.match(rel):
            for i, line in enumerate(visible_lines(src), 1):
                for name, pat in WORDS:
                    if re.search(pat, line): bad.append({"file": rel, "line": i, "rule": name + " in visible text", "text": line.strip()[:120]})
                for m in BRACKET.finditer(line):
                    bad.append({"file": rel, "line": i, "rule": "bracket placeholder", "text": m.group(0)})
    print(json.dumps({"pass": not bad, "files_checked": len(files), "violations": bad}, indent=2))
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
