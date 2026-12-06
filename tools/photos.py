#!/usr/bin/env python3
"""Turn original photos into web copies and list them on the site.

Beyond the Lab (one album per event or hobby):
    1. put the originals (jpg, png, heic-converted jpg…, and .mp4 videos) in   images/life/<album>/raw/
    2. run   python3 tools/photos.py life <album>
   Each photo becomes <album>/NN.webp (1600 px, for the viewer) + NN-mid.webp (1000 px) + NN-thumb.webp (520 px)
   (the page picks the size each screen needs); videos are copied as they are.
   New items are added to content/life.json → life.albums (the album is created at the bottom if it is new,
   titled after the folder; edit its title, place, year, colour there).

Project pages:
    1. put the originals in   images/projects/<slug>/raw/
    2. run   python3 tools/photos.py project <slug>
   Each becomes images/projects/<slug>/<name>.webp and is added to content/projects/<slug>.json → images.
   Write the captions in that file afterwards.

Running it again only handles files that are new in raw/ (raw/ is never published).
"""
import json, shutil, sys
from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
PHOTO = {".jpg", ".jpeg", ".png", ".webp", ".tif", ".tiff"}
VIDEO = {".mp4"}


def webp(src, out, size):
    im = ImageOps.exif_transpose(Image.open(src)).convert("RGB")
    im.thumbnail((size, size))
    im.save(out, "WEBP", quality=80, method=6)
    return im.width, im.height


def save(path, data):
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def life(album):
    folder = ROOT / "images/life" / album
    raw = folder / "raw"
    if not raw.is_dir():
        sys.exit(f"Put the originals in images/life/{album}/raw/ first.")
    cfile = ROOT / "content/life.json"
    data = json.loads(cfile.read_text(encoding="utf-8"))
    albums = data["life"].setdefault("albums", [])
    a = next((x for x in albums if x["dir"].rstrip("/").endswith("/" + album)), None)
    if not a:
        a = {"title": album.replace("-", " ").title(), "dir": f"images/life/{album}/", "accent": "#6fa8c7", "tone": "light", "items": []}
        albums.append(a)
        print(f"+ new album “{a['title']}” added at the bottom of content/life.json")
    done = {it.get("_raw") for it in a["items"]}
    n = max([int(Path(it["src"]).stem) for it in a["items"] if Path(it["src"]).stem.isdigit()] or [0])
    for f in sorted(raw.iterdir()):
        ext = f.suffix.lower()
        if f.name in done or ext not in PHOTO | VIDEO:
            continue
        if ext in VIDEO:
            name = f.stem.replace(" ", "-").lower() + ".mp4"
            shutil.copy2(f, folder / name)
            a["items"].append({"src": name, "video": True, "_raw": f.name})
        else:
            n += 1
            name = f"{n:02d}.webp"
            w, h = webp(f, folder / name, 1600)
            webp(f, folder / f"{n:02d}-thumb.webp", 520)
            webp(f, folder / f"{n:02d}-mid.webp", 1000)
            a["items"].append({"src": name, "w": w, "h": h, "_raw": f.name})
        print(f"{album}: {f.name} → {name}")
    save(cfile, data)


def project(slug):
    raw = ROOT / "images/projects" / slug / "raw"
    cfile = ROOT / "content/projects" / f"{slug}.json"
    if not raw.is_dir():
        sys.exit(f"Put the originals in images/projects/{slug}/raw/ first.")
    if not cfile.exists():
        sys.exit(f"Create content/projects/{slug}.json first (copy content/projects/_template.json).")
    data = json.loads(cfile.read_text(encoding="utf-8"))
    images = data.setdefault("images", [])
    known = {im["src"] for im in images}
    for f in sorted(p for p in raw.iterdir() if p.suffix.lower() in PHOTO):
        out = raw.parent / (f.stem.replace(" ", "-").lower() + ".webp")
        src = str(out.relative_to(ROOT))
        if src in known:
            continue
        w, h = webp(f, out, 1600)
        images.append({"src": src, "caption": "", "alt": "", "w": w, "h": h})
        print(f"{slug}: {f.name} → {out.name} ({w}×{h})")
    save(cfile, data)


if len(sys.argv) != 3 or sys.argv[1] not in ("life", "project"):
    sys.exit(__doc__)
(life if sys.argv[1] == "life" else project)(sys.argv[2])
print("Done. Now run: python3 tools/build.py")
