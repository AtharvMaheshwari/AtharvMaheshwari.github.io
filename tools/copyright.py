#!/usr/bin/env python3
"""Write the copyright notice into the built-in metadata of every published photo and video.

  python3 tools/copyright.py          (tools/build.py runs this on every build)

The notice comes from content/site.json → copyright (holder, notice, terms). It is written as:
  - .webp / .jpg: EXIF (Copyright, Artist) and XMP (dc:rights, dc:creator, xmpRights) fields;
  - .mp4: the © copyright and © artist tags.
Only the metadata is added: the pixels are not re-compressed, so nothing loses quality.
Files that already carry the current notice are left alone; originals in raw/ and private/ are skipped.
"""
import io
import json
import struct
import sys
from pathlib import Path
from xml.sax.saxutils import escape

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SKIP = {"raw", "private", "node_modules", ".git", ".preview", ".impeccable"}
KINDS = {".webp", ".jpg", ".jpeg", ".mp4"}


def notice():
    c = json.loads((ROOT / "content/site.json").read_text(encoding="utf-8"))["copyright"]
    return c["holder"], c["notice"], c["terms"]


def exif_tiff(holder, rights):
    e = Image.Exif()
    e[0x8298] = rights.replace("©", "Copyright")   # Copyright (EXIF text is plain ASCII)
    e[0x013B] = holder   # Artist
    return e.tobytes()[6:]   # drop the "Exif\0\0" prefix: raw TIFF data


def xmp(holder, rights, terms):
    h, r, t = escape(holder), escape(rights), escape(terms)
    return f'''<?xpacket begin="﻿" id="W5M0MpCehiHzreSzNTczkc9d"?>
<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">
<rdf:Description rdf:about="" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:xmpRights="http://ns.adobe.com/xap/1.0/rights/" xmlns:photoshop="http://ns.adobe.com/photoshop/1.0/">
<dc:creator><rdf:Seq><rdf:li>{h}</rdf:li></rdf:Seq></dc:creator>
<dc:rights><rdf:Alt><rdf:li xml:lang="x-default">{r}</rdf:li></rdf:Alt></dc:rights>
<xmpRights:Marked>True</xmpRights:Marked>
<xmpRights:UsageTerms><rdf:Alt><rdf:li xml:lang="x-default">{t}</rdf:li></rdf:Alt></xmpRights:UsageTerms>
<photoshop:Credit>{h}</photoshop:Credit>
</rdf:Description></rdf:RDF></x:xmpmeta>
<?xpacket end="w"?>'''.encode("utf-8")


# ---------- WebP: RIFF chunks; EXIF and XMP go after the image data, flagged in a VP8X header ----------
def chunks(d):
    i, out = 12, []
    while i + 8 <= len(d):
        tag, n = d[i:i + 4], struct.unpack("<I", d[i + 4:i + 8])[0]
        out.append([tag, d[i + 8:i + 8 + n]])
        i += 8 + n + (n & 1)
    return out


def webp(path, ex, xm):
    d = path.read_bytes()
    cs = [c for c in chunks(d) if c[0] not in (b"EXIF", b"XMP ")]
    if cs[0][0] != b"VP8X":   # simple file: add the extended header it needs
        im = Image.open(path)
        w, h = im.size
        alpha = 0x10 if im.mode in ("RGBA", "LA") else 0
        cs.insert(0, [b"VP8X", bytes([alpha]) + b"\0\0\0" + (w - 1).to_bytes(3, "little") + (h - 1).to_bytes(3, "little")])
    head = bytearray(cs[0][1])
    head[0] |= 0x08 | 0x04   # EXIF and XMP present
    cs[0][1] = bytes(head)
    cs += [[b"EXIF", ex], [b"XMP ", xm]]
    body = b"".join(t + struct.pack("<I", len(c)) + c + (b"\0" if len(c) & 1 else b"") for t, c in cs)
    path.write_bytes(b"RIFF" + struct.pack("<I", 4 + len(body)) + b"WEBP" + body)


# ---------- JPEG: APP1 segments right after the start marker ----------
def jpeg(path, ex, xm):
    d = path.read_bytes()
    i, keep = 2, []
    while i < len(d) and d[i] == 0xFF and d[i + 1] not in (0xDA, 0xD9):
        n = struct.unpack(">H", d[i + 2:i + 4])[0]
        seg = d[i:i + 2 + n]
        if not (d[i + 1] == 0xE1 and (seg[4:10] == b"Exif\0\0" or seg[4:33] == b"http://ns.adobe.com/xap/1.0/\0")):
            keep.append(seg)
        i += 2 + n
    app1 = lambda p: b"\xff\xe1" + struct.pack(">H", len(p) + 2) + p
    first = [s for s in keep if s[1] == 0xE0]   # JFIF header stays first
    rest = [s for s in keep if s[1] != 0xE0]
    path.write_bytes(d[:2] + b"".join(first) + app1(b"Exif\0\0" + ex) + app1(b"http://ns.adobe.com/xap/1.0/\0" + xm) + b"".join(rest) + d[i:])


# ---------- MP4: moov/udta/meta/ilst with ©cpy and ©ART (only when moov comes last, so no offsets move) ----------
def box(t, p):
    return struct.pack(">I", 8 + len(p)) + t + p


def mp4(path, holder, rights):
    d = path.read_bytes()
    i, boxes = 0, []
    while i < len(d):
        n = struct.unpack(">I", d[i:i + 4])[0]
        if n < 8:
            return "skipped (unusual box layout)"
        boxes.append((d[i + 4:i + 8], i, n))
        i += n
    if boxes[-1][0] != b"moov":
        return "skipped (moov is not last; re-export without 'fast start')"
    _, at, n = boxes[-1]
    moov, j, kids = d[at + 8:at + n], 0, b""
    while j < len(moov):
        m = struct.unpack(">I", moov[j:j + 4])[0]
        if moov[j + 4:j + 8] != b"udta":
            kids += moov[j:j + m]
        j += m
    item = lambda t, s: box(t, box(b"data", b"\0\0\0\x01\0\0\0\0" + s.encode("utf-8")))
    hdlr = box(b"hdlr", b"\0" * 8 + b"mdirappl" + b"\0" * 9)
    meta = box(b"meta", b"\0\0\0\0" + hdlr + box(b"ilst", item(b"\xa9cpy", rights) + item(b"\xa9ART", holder)))
    path.write_bytes(d[:at] + box(b"moov", kids + box(b"udta", meta)))
    return None


def main():
    holder, rights, terms = notice()
    ex, xm, mark = exif_tiff(holder, rights), xmp(holder, rights, terms), rights.encode("utf-8")
    done, skipped = 0, []
    for f in sorted(ROOT.rglob("*")):
        if f.suffix.lower() not in KINDS or not f.is_file() or SKIP & set(f.relative_to(ROOT).parts):
            continue
        d = f.read_bytes()
        if mark in d and (f.suffix.lower() == ".mp4" or terms.encode("utf-8") in d):
            continue   # already carries the current notice
        kind = f.suffix.lower()
        if kind == ".webp":
            webp(f, ex, xm)
        elif kind in (".jpg", ".jpeg"):
            jpeg(f, ex, xm)
        else:
            why = mp4(f, holder, rights)
            if why:
                skipped.append(f"{f.relative_to(ROOT)}: {why}")
                continue
        Image.open(f).verify() if kind != ".mp4" else None   # still a valid image
        done += 1
    return done, skipped


if __name__ == "__main__":
    n, sk = main()
    for s in sk:
        print("! " + s)
    print(f"✓ copyright written into {n} file(s)")
