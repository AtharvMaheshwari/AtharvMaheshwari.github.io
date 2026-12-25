#!/usr/bin/env python3
"""The one command to run after editing anything:   python3 tools/build.py

It never changes what you wrote in content/. It:
  1. checks every content/*.json file is valid JSON (and says which line is wrong if not);
  2. warns about images, videos and files that content/ points to but that don't exist,
     and about files in resources/files/ that aren't listed on the Resources page;
  3. writes the page for every project in content/projects.json → pageOrder
     (projects/<slug>/index.html: the Projects list with that project's panel open), so a new project needs no HTML;
  4. writes each page's browser-tab title, search-engine description and no-JavaScript
     text from the "text" block of its content file;
  5. stamps a fresh ?v= on every CSS/JS link, so browsers load the newest files;
  6. writes each page's address for Google (canonical) and its link-preview card (title, description,
     picture: content/site.json → share.image) for LinkedIn, WhatsApp and the like;
  7. adds the visit counter (GoatCounter, content/site.json → analytics) to every page;
  7b. writes the copyright notice (content/site.json → copyright) into every photo and video's metadata (tools/copyright.py);
  8. writes sitemap.xml and robots.txt (every page, for Google), using the address in content/site.json → links.site.
"""
import glob, html, json, re, subprocess, sys, time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SKIP = ("_archive", ".preview", "node_modules", "private", "new content dump", "tools")
problems, notes = [], []


def load(rel):
    p = ROOT / rel
    try:
        return json.loads(p.read_text(encoding="utf-8"))
    except json.JSONDecodeError as e:
        problems.append(f"{rel}, line {e.lineno}, column {e.colno}: {e.msg}. "
                        "Usually a missing or extra comma, or a missing quote, on that line or the one before.")
        return None


# ---------- 1. every JSON file must parse ----------
data = {}
for f in sorted(glob.glob(str(ROOT / "content/**/*.json"), recursive=True)):
    rel = str(Path(f).relative_to(ROOT))
    data[rel] = load(rel)
if problems:
    print("\n".join("✗ " + p for p in problems))
    sys.exit("Fix the file(s) above and run again. Nothing else was changed.")

site, projects = data["content/site.json"], data["content/projects.json"]
NAME = site["person"]["name"]
SUFFIX = site["text"]["titleSuffix"].replace("{name}", NAME)


# ---------- 2. referenced files must exist ----------
def walk(x, path=""):
    if isinstance(x, dict):
        for k, v in x.items():
            if not k.startswith("_"):
                yield from walk(v, f"{path}.{k}" if path else k)
    elif isinstance(x, list):
        for i, v in enumerate(x):
            yield from walk(v, f"{path}[{i}]")
    elif isinstance(x, str):
        yield path, x

LOCAL = re.compile(r"^(images|models|resources/files)/.+\.\w+$|^[\w-]+\.pdf$")
for rel, d in data.items():
    if rel.endswith("_template.json"):
        continue
    for where, v in walk(d):
        if LOCAL.match(v) and not (ROOT / v).exists():
            notes.append(f"{rel} → {where}: file not found: {v}")
for a in data["content/life.json"]["life"].get("albums", []):
    for it in a["items"]:
        f = ROOT / a["dir"] / it["src"]
        if not f.exists():
            notes.append(f"content/life.json → album “{a['title']}”: file not found: {a['dir']}{it['src']}")
        elif not it.get("video") and not (ROOT / a["dir"] / it["src"].replace(".webp", "-thumb.webp")).exists():
            notes.append(f"content/life.json → album “{a['title']}”: missing small copy for {it['src']} (run tools/photos.py life {Path(a['dir']).name})")
        elif not it.get("video") and not (ROOT / a["dir"] / it["src"].replace(".webp", "-mid.webp")).exists():
            notes.append(f"content/life.json → album “{a['title']}”: missing medium copy for {it['src']} (run tools/photos.py life {Path(a['dir']).name})")
listed = {it.get("file") for c in data["content/resources.json"]["categories"] for it in c["items"]}
for f in (ROOT / "resources/files").rglob("*"):
    if f.is_file() and not f.name.startswith(".") and str(f.relative_to(ROOT)) not in listed:
        notes.append(f"resources/files: {f.relative_to(ROOT)} is not listed in content/resources.json, so it isn't shown")
for s in sum((projects.get(k, []) for k in ("academicProjects", "academicStudies", "technicalProjects", "pageOrder")), []):
    if s != "rover" and f"content/projects/{s}.json" not in data:
        notes.append(f"content/projects.json lists “{s}” but content/projects/{s}.json doesn't exist")


# ---------- 3. one page per project in pageOrder ----------
PROJECT_PAGE = (ROOT / "tools/templates/project.html").read_text(encoding="utf-8")
for slug in projects["pageOrder"]:
    out = ROOT / "projects" / slug / "index.html"
    new = not out.exists()
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(PROJECT_PAGE.replace("{slug}", slug), encoding="utf-8")   # always from the template, then stamped below
    if new:
        print(f"+ created projects/{slug}/index.html")


# ---------- 4. titles, descriptions, no-JavaScript text ----------
def md(s, depth):  # [text](link) → <a>, relative to the page
    s = html.escape(s, quote=False)
    return re.sub(r"\[([^\]]+)\]\(([^)\s]+)\)", lambda m: f'<a href="{"../" * depth if not re.match(r"https?:|mailto:", m[2]) else ""}{m[2]}">{m[1]}</a>', s).replace("`", "")

def stamp(page, title, desc, noscript=None, heading=None, share=True):
    p = ROOT / page
    if not p.exists():
        return
    s = p.read_text(encoding="utf-8")
    depth = page.count("/")
    a = html.escape
    s = re.sub(r"<title>.*?</title>", lambda m: f"<title>{a(title, quote=False)}</title>", s, count=1)
    s = re.sub(r'<meta name="description" content="[^"]*">', lambda m: f'<meta name="description" content="{a(desc)}">', s, count=1)
    s = re.sub(r'<meta property="og:description" content="[^"]*">', lambda m: f'<meta property="og:description" content="{a(desc)}">', s, count=1)
    if share:  # canonical address + link-preview card, between markers so a rebuild replaces it
        s = re.sub(r'\n  <meta property="og:[^>]*>', "", s)
        s = re.sub(r"\n  <!-- share -->.*?<!-- /share -->", "", s, flags=re.S)
        u = BASE + page.removesuffix("index.html")
        img = BASE + SHARE["image"]
        card = (f'\n  <!-- share -->\n  <link rel="canonical" href="{a(u)}">\n'
                f'  <meta property="og:type" content="website">\n  <meta property="og:site_name" content="{a(NAME)}">\n'
                f'  <meta property="og:title" content="{a(title)}">\n  <meta property="og:description" content="{a(desc)}">\n'
                f'  <meta property="og:url" content="{a(u)}">\n  <meta property="og:image" content="{a(img)}">\n'
                f'  <meta property="og:image:width" content="{SHARE["width"]}">\n  <meta property="og:image:height" content="{SHARE["height"]}">\n'
                f'  <meta property="og:image:alt" content="{a(SHARE["alt"])}">\n  <meta name="twitter:card" content="summary_large_image">\n'
                f'  <link rel="icon" href="{BASE}favicon.ico" sizes="48x48">\n  <link rel="icon" href="{BASE}favicon-192.png" type="image/png" sizes="192x192">\n'
                f'  <link rel="apple-touch-icon" href="{BASE}apple-touch-icon.png">\n'
                + (f'  <script type="application/ld+json">{LDJSON}</script>\n' if page == "index.html" else "")
                + '  <!-- /share -->')
        s = re.sub(r'(<meta name="description" content="[^"]*">)', lambda m: m.group(1) + card, s, count=1)
    if noscript is not None:
        s = re.sub(r"<noscript>.*?</noscript>", lambda m: f'<noscript><div class="wrap section"><h1>{a(heading, quote=False)}</h1><p>{md(noscript, depth)}</p></div></noscript>', s, count=1, flags=re.S)
    p.write_text(s, encoding="utf-8")

PAGES = {  # page file → (content file, heading shown in the no-JavaScript text)
    "index.html": ("content/home.json", NAME),
    "academics/index.html": ("content/academics.json", None),
    "projects/index.html": ("content/projects.json", None),
    "rover/index.html": ("content/rover/page.json", None),
    "resources/index.html": ("content/resources.json", None),
    "life/index.html": ("content/life.json", None),
    "contact/index.html": ("content/contact.json", None),
    "404.html": ("content/404.json", None),
    "play/index.html": ("content/snake.json", None),
}
BASE = site["links"]["site"].rstrip("/") + "/"
# who the site is about and what it is called (Google uses this for the name shown above search results)
_P, _L = site["person"], site["links"]
LDJSON = json.dumps({"@context": "https://schema.org", "@graph": [
    {"@type": "WebSite", "name": NAME, "url": BASE},
    {"@type": "Person", "name": NAME, "url": BASE, "image": BASE + _P["headshot"], "description": _P["descriptor"],
     "sameAs": [u for u in (_L.get("github"), _L.get("linkedin"), _L.get("iitbHomepage")) if u]},
]}, ensure_ascii=False).replace("</", "<\\/")
# 404.html is served for missing addresses at any depth, so its links resolve from the site's root path
_404 = ROOT / "404.html"
_base = "/" + BASE.split("://", 1)[1].split("/", 1)[1]
_t = _404.read_text(encoding="utf-8")
_u = re.sub(r'<base href="[^"]*">', f'<base href="{_base}">', _t, count=1)
if _u != _t:
    _404.write_text(_u, encoding="utf-8")
if not (ROOT / "favicon.ico").exists():   # real icon files (Google can't use an icon embedded in the page)
    subprocess.run([sys.executable, str(ROOT / "tools/icons.py")], check=True)
SHARE = site["share"]
for page, (src, heading) in PAGES.items():
    t = data[src]["text"]
    stamp(page, t["title"], t["description"], t.get("noscript"), heading or t.get("heading", "").replace("\n", " "), share=page != "404.html")
for slug in projects["pageOrder"]:
    p = data.get(f"content/projects/{slug}.json")
    if p:
        stamp(f"projects/{slug}/index.html", p["title"] + SUFFIX, p.get("short") or p.get("summary", ""), p.get("short", ""), p["title"])


# ---------- 5. fresh ?v= on CSS/JS links ----------
V = time.strftime("%Y%m%d%H%M")
for f in glob.glob(str(ROOT / "**/*.html"), recursive=True):
    rel = str(Path(f).relative_to(ROOT))
    if rel.startswith(SKIP):
        continue
    s = Path(f).read_text(encoding="utf-8")
    t = re.sub(r'((?:src|href)="(?:\.\./)*assets/[^"?]+\.(?:js|css))(?:\?v=[^"]*)?"', lambda m: f'{m.group(1)}?v={V}"', s)
    if t != s:
        Path(f).write_text(t, encoding="utf-8")

# ---------- 7. visit counter on every page (GoatCounter: no cookies; it ignores localhost, so previews don't count) ----------
GC = (site.get("analytics") or {}).get("goatcounter", "")
COUNTER = (f'\n  <!-- counter -->\n  <script data-goatcounter="https://{GC}.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>\n  <!-- /counter -->' if GC else "")
for f in glob.glob(str(ROOT / "**/*.html"), recursive=True):
    rel = str(Path(f).relative_to(ROOT))
    if rel.startswith(SKIP) or rel.startswith("google"):
        continue
    s = Path(f).read_text(encoding="utf-8")
    t = re.sub(r"\n  <!-- counter -->.*?<!-- /counter -->", "", s, flags=re.S)
    t = re.sub(r"\s*</body>", (COUNTER + "\n</body>").replace("\\", "\\\\"), t, count=1)   # no blank lines pile up
    if t != s:
        Path(f).write_text(t, encoding="utf-8")


# ---------- 7b. copyright notice inside every photo and video (metadata only; pixels untouched) ----------
sys.path.insert(0, str(ROOT / "tools"))
sys.dont_write_bytecode = True
import copyright as _cr
_n, _skipped = _cr.main()
notes += _skipped


# ---------- 8. sitemap.xml: every public page, with the date its content last changed ----------
def changed(*files):  # date of the last commit touching these files (today if they have uncommitted changes)
    try:
        dirty = subprocess.run(["git", "status", "--porcelain", "--", *files], cwd=ROOT, capture_output=True, text=True).stdout.strip()
        last = subprocess.run(["git", "log", "-1", "--format=%cs", "--", *files], cwd=ROOT, capture_output=True, text=True).stdout.strip()
        return time.strftime("%Y-%m-%d") if dirty or not last else last
    except OSError:
        return time.strftime("%Y-%m-%d")

entries = [(page.removesuffix("index.html"), changed(src)) for page, (src, _) in PAGES.items() if page != "404.html"]
entries += [(f"projects/{s}/", changed(f"content/projects/{s}.json")) for s in projects["pageOrder"] if f"content/projects/{s}.json" in data]
(ROOT / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + "".join(f"  <url><loc>{html.escape(BASE + u)}</loc><lastmod>{d}</lastmod></url>\n" for u, d in entries)
    + "</urlset>\n", encoding="utf-8")

# robots.txt: lets every crawler in and points it to the sitemap (only read at the domain root)
(ROOT / "robots.txt").write_text(f"User-agent: *\nAllow: /\n\nSitemap: {BASE}sitemap.xml\n", encoding="utf-8")

for n in notes:
    print("! " + n)
print(f"✓ built (version {V}){', with ' + str(len(notes)) + ' warning(s) above' if notes else ''}")
