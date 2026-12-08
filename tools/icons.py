#!/usr/bin/env python3
"""Draw the site icon (the round "AM" mark) as real files, which Google needs for search results:
favicon.ico (16–48 px), favicon-48.png, favicon-192.png and apple-touch-icon.png (180 px).
  python3 tools/icons.py [folder]     (default: the site root; tools/build.py runs it when files are missing)
Initials come from content/site.json → person.name."""
import json, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
FONTS = ["/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf", "/usr/share/fonts/truetype/paratype/PTM55F.ttf"]


def draw(px):
    name = json.loads((ROOT / "content/site.json").read_text(encoding="utf-8"))["person"]["name"]
    ini = "".join(w[0] for w in name.split()[:2]).upper()
    S = 512
    im = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.ellipse((8, 8, S - 8, S - 8), fill="#f6f3ec", outline="#1b1a17", width=16)
    font = next((ImageFont.truetype(f, 200) for f in FONTS if Path(f).exists()), ImageFont.load_default())
    d.text((S / 2, S / 2 + 6), ini, font=font, fill="#1b1a17", anchor="mm")
    return im.resize((px, px), Image.LANCZOS)


def write(folder):
    folder = Path(folder)
    draw(48).save(folder / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])
    draw(48).save(folder / "favicon-48.png")
    draw(192).save(folder / "favicon-192.png")
    bg = Image.new("RGBA", (180, 180), "#f6f3ec"); bg.alpha_composite(draw(180)); bg.convert("RGB").save(folder / "apple-touch-icon.png")


if __name__ == "__main__":
    write(sys.argv[1] if len(sys.argv) > 1 else ROOT)
    print("✓ icons written")
