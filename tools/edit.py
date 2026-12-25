#!/usr/bin/env python3
"""Edit the site's content by clicking on the site itself.

  python3 tools/edit.py            then open http://127.0.0.1:8000/

Serves the site locally with an editor on top (tools/editor/). Double-click any text to change it, or an image
to replace it; lists (points, bullets, photos, …) get Add / Remove / Move buttons. Saving writes straight into the
right file in content/ (same structure, same formatting) and rebuilds the site in the background.
Nothing here is published: the editor only exists while this script runs. Stop it with Ctrl+C,
then check the changes with `git diff` and commit as usual.
"""
import copy
import http.server
import io
import json
import re
import subprocess
import sys
import threading
import time
import urllib.parse
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
EDITOR = ROOT / "tools/editor"
CONTENT = ROOT / "content"
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
INJECT = '\n<link rel="stylesheet" href="/__edit/editor.css">\n<script src="/__edit/editor.js"></script>\n'


# ---------- content files ----------
def content_file(rel):
    p = (ROOT / rel).resolve()
    if CONTENT.resolve() not in p.parents or p.suffix != ".json" or not p.is_file():
        raise ValueError(f"not a content file: {rel}")
    return p


def load(rel):
    return json.loads(content_file(rel).read_text(encoding="utf-8"))


def save(rel, data):
    content_file(rel).write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def walk_to(data, path):
    for k in path:
        data = data[k]
    return data


def nearest_list(path):
    """index in path of the innermost list item (the list is at path[:i], the item number is path[i])"""
    for i in range(len(path) - 1, -1, -1):
        if isinstance(path[i], int):
            return i
    return None


def blank(x):
    """a new list item shaped like an existing one: text emptied to a placeholder, notes and flags dropped"""
    if isinstance(x, str):
        return "New text"
    if isinstance(x, dict):
        return {k: blank(v) for k, v in x.items() if not k.startswith("_") and k not in ("hero", "wide")}
    if isinstance(x, list):
        return [blank(x[0])] if x else []
    return x


def apply_op(rel, path, op, value=None):
    data = load(rel)
    if op == "set":
        parent = walk_to(data, path[:-1])
        if not isinstance(parent[path[-1]], str):
            raise ValueError("only text can be set")
        parent[path[-1]] = value
    else:
        i = nearest_list(path)
        if i is None:
            raise ValueError("this text is not part of a list")
        lst, n = walk_to(data, path[:i]), path[i]
        if op == "add":
            lst.insert(n + 1, blank(lst[n]))
        elif op == "remove":
            lst.pop(n)
        elif op in ("up", "down"):
            m = n - 1 if op == "up" else n + 1
            if 0 <= m < len(lst):
                lst[n], lst[m] = lst[m], lst[n]
        else:
            raise ValueError(op)
    save(rel, data)


# ---------- images ----------
def all_files():
    return sorted(str(p.relative_to(ROOT)) for p in CONTENT.rglob("*.json"))


def find_image(src):
    """every place in content/ that points at this image file (full path, or file name inside an album's dir)"""
    out = []

    def go(x, path, d):
        if isinstance(x, dict):
            d = x.get("dir", d) if isinstance(x.get("dir"), str) else d
            for k, v in x.items():
                if not k.startswith("_"):
                    go(v, path + [k], d)
        elif isinstance(x, list):
            for k, v in enumerate(x):
                go(v, path + [k], d)
        elif isinstance(x, str) and (x == src or (d and d.rstrip("/") + "/" + x == src)):
            out.append(path)

    found = []
    for rel in all_files():
        out.clear()
        go(load(rel), [], None)
        found += [{"file": rel, "path": p} for p in out]
    return found


def slug(name):
    return re.sub(r"[^a-z0-9]+", "-", Path(name).stem.lower()).strip("-") or "image"


def store_image(raw, original, folder):
    """save the upload as optimized .webp (plus -mid and -thumb copies for Beyond the Lab albums);
    the original goes to raw/ (not published), kept as proof the photo is yours"""
    folder = ROOT / folder
    folder.mkdir(parents=True, exist_ok=True)
    (folder / "raw").mkdir(exist_ok=True)
    (folder / "raw" / Path(original).name).write_bytes(raw)
    im = ImageOps.exif_transpose(Image.open(io.BytesIO(raw)))
    im = im.convert("RGBA" if im.mode in ("RGBA", "LA") or (im.mode == "P" and "transparency" in im.info) else "RGB")
    album = folder.relative_to(ROOT).as_posix().startswith("images/life/")
    if album:   # albums number their photos 01, 02, …
        nums = [int(m.group(1)) for f in folder.glob("*.webp") if (m := re.fullmatch(r"(\d+)\.webp", f.name))]
        stem = f"{max(nums, default=0) + 1:02d}"
    else:
        stem, k = slug(original), 2
        while (folder / f"{stem}.webp").exists():
            stem, k = f"{slug(original)}-{k}", k + 1
    sizes = [("", 1600, 80)] + ([("-mid", 1000, 76), ("-thumb", 520, 74)] if album else [])
    for suffix, px, q in sizes:
        c = im.copy()
        c.thumbnail((px, px))
        c.save(folder / f"{stem}{suffix}.webp", "WEBP", quality=q, method=6)
    w, h = im.size
    scale = min(1, 1600 / max(w, h))
    return f"{folder.relative_to(ROOT).as_posix()}/{stem}.webp", round(w * scale), round(h * scale)


def apply_image(rel, path, mode, raw, original):
    data = load(rel)
    old = walk_to(data, path)
    if not isinstance(old, str):
        raise ValueError("not an image")
    # the image's folder: the album's dir, or the folder of the current file
    d, x = None, data
    for k in path[:-1]:
        x = x[k]
        if isinstance(x, dict) and isinstance(x.get("dir"), str):
            d = x["dir"]
    folder = d.rstrip("/") if ("/" not in old and d) else str(Path(old).parent)
    newpath, w, h = store_image(raw, original, folder)
    value = newpath if "/" in old else Path(newpath).name

    def fit(obj, key):
        obj[key] = value
        if "w" in obj:
            obj["w"], obj["h"] = w, h
        if "_raw" in obj:
            obj["_raw"] = Path(original).name

    if mode == "replace":
        parent = walk_to(data, path[:-1])
        fit(parent, path[-1]) if isinstance(parent, dict) else parent.__setitem__(path[-1], value)
    elif mode == "add":
        i = nearest_list(path)
        if i is None:
            raise ValueError("this image is not part of a list")
        lst, n = walk_to(data, path[:i]), path[i]
        item = copy.deepcopy(lst[n])
        if isinstance(item, dict):
            item = {k: ("" if isinstance(v, str) and k != path[i + 1] else v)   # new photo: empty caption / alt
                    for k, v in item.items() if k not in ("hero", "wide", "video")}
            fit(item, path[i + 1])
        else:
            item = value
        lst.insert(n + 1, item)
    else:
        raise ValueError(mode)
    save(rel, data)
    return value


# ---------- rebuild in the background, a moment after the last save ----------
_timer, _lock = None, threading.Lock()


def rebuild_soon():
    global _timer

    def run():
        with _lock:
            r = subprocess.run([sys.executable, str(ROOT / "tools/build.py")], cwd=ROOT, capture_output=True, text=True)
            print((r.stdout.strip().splitlines() or ["build: no output"])[-1] if r.returncode == 0 else "build failed:\n" + r.stderr)

    if _timer:
        _timer.cancel()
    _timer = threading.Timer(1.5, run)
    _timer.start()


# ---------- the server ----------
class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=str(ROOT), **k)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, *a):
        pass

    def reply(self, code, obj):
        body = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def html(self, f, code=200):
        s = f.read_text(encoding="utf-8").replace("</body>", INJECT + "</body>", 1)
        body = s.encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        u = urllib.parse.urlsplit(self.path)
        p = urllib.parse.unquote(u.path)
        if p.startswith("/__edit/"):
            name = p[len("/__edit/"):]
            if name == "index":
                return self.reply(200, {rel: load(rel) for rel in all_files()})
            if name == "find-image":
                return self.reply(200, find_image(urllib.parse.parse_qs(u.query).get("src", [""])[0]))
            f = EDITOR / name
            if f.is_file() and f.parent == EDITOR:
                return self.file(f)
            return self.reply(404, {"error": "not found"})
        target = (ROOT / p.lstrip("/")).resolve()
        if ROOT.resolve() not in target.parents and target != ROOT.resolve():
            return self.reply(403, {"error": "outside the site"})
        if target.is_dir():
            if not p.endswith("/"):
                self.send_response(301)
                self.send_header("Location", p + "/")
                return self.end_headers()
            target = target / "index.html"
        if target.suffix == ".html" and target.is_file():
            return self.html(target)
        if not target.exists():
            return self.html(ROOT / "404.html", 404)
        return super().do_GET()

    def file(self, f):
        body = f.read_bytes()
        self.send_response(200)
        self.send_header("Content-Type", "text/css" if f.suffix == ".css" else "text/javascript")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_POST(self):
        u = urllib.parse.urlsplit(self.path)
        n = int(self.headers.get("Content-Length") or 0)
        raw = self.rfile.read(n)
        try:
            if u.path == "/__edit/op":
                q = json.loads(raw)
                apply_op(q["file"], q["path"], q["op"], q.get("value"))
                print(f"saved  {q['file']}  {q['op']}  {'.'.join(map(str, q['path']))}")
                rebuild_soon()
                return self.reply(200, {"ok": True})
            if u.path == "/__edit/image":
                q = urllib.parse.parse_qs(u.query)
                path = json.loads(q["path"][0])
                v = apply_image(q["file"][0], path, q["mode"][0], raw, q["name"][0])
                print(f"image  {q['file'][0]}  {q['mode'][0]}  → {v}")
                rebuild_soon()
                return self.reply(200, {"ok": True, "value": v})
            return self.reply(404, {"error": "unknown"})
        except Exception as e:   # report to the editor instead of crashing
            return self.reply(400, {"error": f"{type(e).__name__}: {e}"})


if __name__ == "__main__":
    sys.stdout.reconfigure(line_buffering=True)
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), Handler)
    print(f"Editing at http://127.0.0.1:{PORT}/  (Ctrl+C to stop; then `git diff` to review)")
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        print("\nstopped")
