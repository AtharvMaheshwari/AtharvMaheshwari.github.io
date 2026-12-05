# atharvmaheshwari.github.io/homepage

Personal site of Atharv Maheshwari. Plain HTML/CSS/JS with no build step, hosted on GitHub Pages.

## Editing content (no code needed)

| What | Where |
|---|---|
| Everything from the CV: bio, stats, education, skills, courses, TAs, honours, rover, Braille, life, links | `content/cv.json` |
| One project page | `content/projects/<slug>.json` (summary, supervisor, role, method, results, links, theme) |
| Which projects appear where | `featured`, `keyProjects`, `earlierWork` in `content/cv.json` |
| CV download | replace `assets/cv.pdf` |
| Rover CAD views | `models/rover/cad.json` |

### Add a new project
1. Copy any file in `content/projects/` to `content/projects/<new-slug>.json` and edit it.
   `theme` can be `chip`, `lattice`, `saddle`, `nightsky`, `honeycomb` or `default`.
2. Add the slug to `content/projects/index.json` and to one of the lists in `content/cv.json`.
3. Copy `projects/josephson/index.html` to `projects/<new-slug>/index.html` and change `data-slug`, `<title>` and the description.

### Rover CAD (exploded views on the rover page)
1. Export the full assembly from SolidWorks as GLB into `new content dump/` (any path works).
2. Build the web models (once: `cd tools/cad && npm install`):
   `node --max-old-space-size=10000 tools/cad/build.mjs "<path>/ver8.2.glb"`
   This writes `models/rover/{rover,hub,arm}.glb`: electronics removed (PCBs, IMU, limit switches,
   slip ring), motors kept as plain grey shapes, meshes simplified, colours reduced, compressed (~7 MB).
   Edit the `REMOVE` / `MOTOR` patterns in `build.mjs` to change what is dropped or greyed.
3. The scroll sequence lives in `models/rover/cad.json`: one chapter per view (`root` node, `mode`
   radial/axial/hybrid, `axis`, `spread`, camera `view`, `labels`). Node names are as three.js reads
   them: spaces become `_`, dots are dropped (`ver8.2` → `ver82`).

## Preview locally
The pages load JSON, so open them through a local server, not by double-clicking the file:

```
python3 -m http.server 8000
# then open http://localhost:8000/
```

## Deploy
Push to `main`; GitHub Pages serves the repo root. All links are relative, so the site works at `/homepage/` or at a user-site root.

## Layout
```
index.html                home (cooling-down readout)
academics/                paper-style academic record
projects/                 index + one stub page per project
rover/                    rover design & fabrication (content/rover.json), CAD explode view
resources/                notes, project documents (content/resources.json; files in resources/files/)
life/                     hobbies + contact
assets/css/base.css       design system (shared)
assets/js/site.js         header, footer, theme, content loading, cooling effect
assets/js/viz/            interactive figures for project pages
assets/js/cad.js          three.js exploded views + free orbit (loaded on demand)
tools/cad/                build script for the rover web models
content/                  all text content
old-attempt/              the previous unfinished redesign, kept for reference
```

## Adding photos and documents
- **Photos:** put originals in `images/projects/<slug>/raw/` and run `python3 tools/optimize_images.py`. It writes web-sized `.webp` copies and adds them to that project's `images` list; then fill in each `caption` and `alt` in `content/projects/<slug>.json`. Mark an image `"wide": true` to span the full width.
- **Private documents for reference:** put reports, slides and PDFs in `private/<slug>/`. This folder is git-ignored, so nothing in it is published.
- **Public resources (Resources page):** put the file in `resources/files/notes/`, `docs/` or `other/`, then add an entry to the matching category in `content/resources.json`:
  `{ "title": "PH 309 Quantum Mechanics II notes", "kind": "Notes", "meta": "Autumn 2026", "file": "resources/files/notes/ph309.pdf", "desc": "Lecture notes, chapters 1–6." }`
  Use `"url"` instead of `"file"` for a Google Drive or other link. Add `"project": "<slug>"` to link a main project page.
- **Main vs side projects:** `mainProjects` and `sideProjects` in `content/cv.json`. Side projects show only their `points` on the Projects page and have no page of their own.
