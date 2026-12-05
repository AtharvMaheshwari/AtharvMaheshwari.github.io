#!/usr/bin/env python3
"""Make web-sized copies of project photos and register them on the project page.

Drop originals into   images/projects/<slug>/raw/   (jpg, jpeg, png, webp, tif)
then run              python3 tools/optimize_images.py [slug ...]

Each image becomes images/projects/<slug>/<name>.webp (max 1600 px, ~80% quality)
and is appended to content/projects/<slug>.json → "images" if not already listed.
Edit the captions in that JSON afterwards. Originals in raw/ are git-ignored.
"""
import json, sys
from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
EXT = {".jpg", ".jpeg", ".png", ".webp", ".tif", ".tiff"}
MAX = 1600

def run(slug):
    raw = ROOT / "images/projects" / slug / "raw"
    data_file = ROOT / "content/projects" / f"{slug}.json"
    if not raw.is_dir():
        return
    if not data_file.exists():
        print(f"skip {slug}: no content/projects/{slug}.json"); return
    data = json.loads(data_file.read_text())
    images = data.setdefault("images", [])
    known = {im["src"] for im in images}
    for f in sorted(p for p in raw.iterdir() if p.suffix.lower() in EXT):
        out = raw.parent / (f.stem.replace(" ", "-").lower() + ".webp")
        im = ImageOps.exif_transpose(Image.open(f)).convert("RGB")
        im.thumbnail((MAX, MAX))
        im.save(out, "WEBP", quality=80, method=6)
        src = str(out.relative_to(ROOT))
        if src not in known:
            images.append({"src": src, "caption": "", "alt": "", "w": im.width, "h": im.height})
        print(f"{slug}: {f.name} → {out.name} ({out.stat().st_size // 1024} KB, {im.width}×{im.height})")
    data_file.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n")

slugs = sys.argv[1:] or [p.name for p in (ROOT / "images/projects").glob("*") if p.is_dir()]
for s in slugs:
    run(s)
