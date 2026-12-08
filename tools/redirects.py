#!/usr/bin/env python3
"""Forward the site's old addresses (…/homepage/…) to the new ones, so old links keep working.

The site moved from https://atharvmaheshwari.github.io/homepage/ to the domain root. GitHub doesn't forward
renamed repos, so the old addresses are served by a small separate repo named "homepage", made by this script:
  - one page per old page address, which forwards at once (a 0-second refresh, which Google treats as a
    permanent move) and keeps any #section;
  - a 404.html that forwards anything else (the CV, images, old project pages) to the same path at the root.

  python3 tools/redirects.py [folder]     (default: ../homepage-redirects next to this repo)
Then push that folder to the GitHub repo "homepage" (Settings → Pages: deploy from the main branch).
Addresses: content/site.json → links.site (new) and oldAddress (old address, wording)."""
import html, json, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
site = json.loads((ROOT / "content/site.json").read_text(encoding="utf-8"))
NEW = site["links"]["site"].rstrip("/") + "/"
OLD = site["oldAddress"]["old"].rstrip("/") + "/"
OLDPATH = "/" + OLD.split("://", 1)[1].split("/", 1)[1]          # /homepage/
out = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT.parent / "homepage-redirects"
out.mkdir(parents=True, exist_ok=True)
a = html.escape
SKIP = {"node_modules", "private", ".preview", ".git", "_archive", ".impeccable"}


def page(target, js):
    link = f'<a href="{a(target)}">{a(target)}</a>'
    return f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>{a(site["person"]["name"])}</title>
  <link rel="canonical" href="{a(target)}">
  <meta http-equiv="refresh" content="0; url={a(target)}">
  <script>{js}</script>
</head>
<body>
  <p>{site["oldAddress"]["moved"].replace("{link}", link)}</p>
</body>
</html>
"""


n = 0
for f in sorted(ROOT.rglob("index.html")):
    rel = f.parent.relative_to(ROOT)
    if SKIP & set(rel.parts):
        continue
    sub = "" if str(rel) == "." else rel.as_posix() + "/"
    dest = out / sub / "index.html"
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_text(page(NEW + sub, f'location.replace({json.dumps(NEW + sub)} + location.search + location.hash);'), encoding="utf-8")
    n += 1
# anything else under the old address: same path at the new root
(out / "404.html").write_text(page(NEW, "var p = location.pathname, o = " + json.dumps(OLDPATH) + ";\n"
    "  location.replace(" + json.dumps(NEW.rstrip("/")) + " + '/' + (p.indexOf(o) === 0 ? p.slice(o.length) : '') + location.search + location.hash);"), encoding="utf-8")
(out / ".nojekyll").write_text("", encoding="utf-8")
(out / "README.md").write_text(f"Forwards the old addresses under {OLD} to {NEW}. Made by tools/redirects.py in the site's repo.\n", encoding="utf-8")
print(f"✓ {n} forwarding pages + 404.html written to {out}")
