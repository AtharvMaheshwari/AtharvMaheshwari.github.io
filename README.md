# atharvmaheshwari.github.io

Personal site of Atharv Maheshwari: plain HTML, CSS and JavaScript, hosted on GitHub Pages.
This file is the guide to updating it by hand.

---

## 1. How the site is built

There are three layers, and you only ever edit the first:

```
content/   WHAT the site says  every word, list, link and photo path, as JSON files   ← you edit these
images/    pictures and videos (plus resources/files/ for PDFs, the CV at the top)    ← you add to these
assets/    HOW it looks        CSS and the scripts that turn content/ into pages      ← leave alone
```

Each page (`index.html`, `academics/`, `projects/`, `rover/`, `resources/`, `life/`, `contact/`, `404.html`)
is an almost empty HTML file. When it opens, its script reads the matching file in `content/` and builds the page.
So **every piece of text on the site lives in `content/`**, either as data (a project, a course, a photo album)
or in the `text` block of that page's file (headings, button labels, small notes, the browser-tab title).

After any change, run one command from the repo folder:

```
python3 tools/build.py
```

It checks every JSON file (and tells you the line of a typo), warns about photos or files that are missing,
creates the page for any new project, copies each page's title and search description into its HTML,
and refreshes the version stamps so visitors see the new files. It never rewrites what you wrote in `content/`.

### Editing on the page itself (the easy way)

```
python3 tools/edit.py
```

then open http://127.0.0.1:8000/ . This is your site with an editor on top (only on your computer; it is never
published). A bar at the bottom left says **Editing: on**.

- **Double-click any text** → a box opens with that text as it is stored. Change it, **Ctrl+Enter** saves, **Esc**
  cancels. `[text](link)` makes a link, Enter adds a line break, and keep `{placeholders}` such as `{year}` as they are.
- **Lists** (bullet points, paragraphs in a list, honours, courses, photos, …): the same box has **＋ Add below**
  (a new item shaped like this one, with "New text" to replace), **↑ ↓** to move, and **Remove**.
- **Double-click an image** → **Replace with…** a new photo, or, in a list of photos, **Add photo after…** / Remove.
  The photo is resized to .webp next to the others (albums also get their -mid and -thumb copies), its original
  goes to `raw/` (not published), and its size is filled in. Add its caption by double-clicking the caption.
- If the same text appears in several places, the box shows a menu: pick the one to change.
- A single click on a link still follows it (after a short pause). Press **E** to switch editing off and on.
- Saving writes straight into the right file in `content/` (same structure; the file is laid out in the standard
  way) and reloads the page where you were; the site rebuilds itself in the background a moment later.

Some things can't be clicked: text the code puts together from several pieces is found piece by piece (double-click
the piece you want), and settings that aren't visible (addresses, slugs, colours, which project goes where) are
still edited in the JSON files. When done: Ctrl+C in the terminal, look over the changes with `git diff`, commit.

---

## 2. Which file holds what

| Page | Its content | Its fixed wording (`text` block) |
|---|---|---|
| Every page (menu, footer, the 300 K → 10 mK scale on Home) | `content/site.json` (name, bio, links, the "Now" line, "updated" date) | `content/site.json` → `text` |
| Home | `content/home.json` (Key Projects, this semester, rover card) | `content/home.json` → `text` |
| Academics & Research | `content/academics.json` (education, research, courses, skills, teaching, journal club, honours, NIUS, referees) | `content/academics.json` → `text` (section names, table headings, notes) |
| Projects list | `content/projects.json` (which projects go where, page order) | `content/projects.json` → `text` |
| A project page | `content/projects/<slug>.json` | `content/projects.json` → `text.projectPage`; interactive figure titles and notes in `text.figures` |
| Rover | `content/rover/team.json` (roles, sponsors, competitions, paper, team website), `content/rover/page.json` (photo, subsystem galleries), `content/rover/cad.json` (3D views) | `content/rover/page.json` → `text` |
| Resources | `content/resources.json` (categories and entries) | `content/resources.json` → `text` |
| Beyond the Lab | `content/life.json` → `life` (intro line, albums) | `content/life.json` → `text` |
| Contact | addresses and profiles from `content/site.json` → `links`, place from `person.location` | `content/contact.json` → `text` (also the photo and time zone) |
| Page not found + Snake | | `content/404.json` → `text` (also the game's wording) |
| Snake page (`play/`, the footer's “Play Snake”) | | `content/snake.json` → `text` (heading); the footer button label is in `content/site.json` → `text.footerGame` |

Every `text` block also has `title` (browser tab), `description` (what search engines show) and, for most pages,
`noscript` (shown if JavaScript is off). These three reach the HTML only when you run `tools/build.py`.

### Writing text in JSON
- Text goes in `"double quotes"`. Items in a list are separated by commas, with **no comma after the last one**.
- `[words](projects/)` makes a link (site paths without a leading `/`, or a full `https://…` address).
- `\n` starts a new line (used in the Rover heading).
- `{name}`, `{year}`, `{date}`, `{cv}`, `{span}`… are filled in by the site; keep them where they are.
- Fields starting with `_` (like `"_how"`) are notes for you; the site ignores them.
- If a page goes blank, run `python3 tools/build.py`: it names the file and line with the mistake.

---

## 3. Adding new things

### A project
1. Copy `content/projects/_template.json` to `content/projects/<slug>.json` (slug: short, lowercase, dashes) and fill it in.
   A project opens as a **side panel** over the Projects page (its address, `projects/<slug>/`, still works on its own).
   The panel reads like an abstract: kind and dates, title, supervisor and place, `links` as buttons at the top,
   `abstract` (one paragraph: the question, what you did, the result), `points` (2–4 outcome bullets),
   `next` (ongoing projects: one sentence), then every figure, two per row (`figs` lists which come first); clicking one opens it
   full-screen on the page. `"viz": "braille"`, `"saddle"` or `"haldane"` adds a playable figure at the end.
   The panel's fixed wording is in `content/projects.json` → `text.projectPage`.
2. In `content/projects.json`, add the slug to `academicProjects` (a full row with its own page),
   `academicStudies` (a short entry, no page) or `technicalProjects` (a tile).
   To give it its own page, also add it to `pageOrder` (that order sets Previous / Next).
3. Photos: put the originals in `images/projects/<slug>/raw/` and run `python3 tools/photos.py project <slug>`.
   They are resized and listed in the project's `images`; then write each `caption`.
4. Run `python3 tools/build.py`. It writes `projects/<slug>/index.html` for you (the Projects page with that panel open).
5. To feature it on Home, add the slug to `featured` in `content/home.json`;
   to list it on Academics & Research, add it to `keyProjects` (or as `"project"` in `research`) in `content/academics.json`.

### Anything on Academics & Research
All in `content/academics.json`, each list in display order:
- **Education timeline**: `education`. Add `"project": "<slug>"` to link an entry to its project page.
- **Education**: `education`. The timeline dot is filled while an entry is ongoing and open once it's completed, worked out from its dates; add `"status": "ongoing"` or `"done"` to override.
- **Publications**: `publications`, newest first (`title`, `authors`, `venue`, `year`, `note`, `url`, and optionally `image`: a small picture of the first page). The section hides itself when the list is empty.
- **Research**: `research` (`{"project": "<slug>"}` for one with a page, or a plain entry with `title`, `where`, `dates`, `bullets`).
- **Courses**: `courses` (grouped by area) and `coursesAlso`. **Skills**: `skills` (grouped by category; an item can be a plain name or `{ "name", "sub", "aside", "wide" }`, see `_skills` in the file); `skillColumns` sets how many per row.
- **Teaching**: `teaching` (`code`, `course`, `prof`, `dates`). **Journal club**: `journalClub`.
- **Honours**: `honors` (`year`, `text`); NIUS: `nius`. **Referees**: `references` (`name`, `position`, `url` of their faculty page; never an email).
- **Section order and names**: `text.sections` lists the sections in display order; move a line to move a section, change its text to rename it. (A brand-new kind of section needs code.)
- **Referees' line** ("Supervisor, …; TA, …") is worked out from the research supervisors and the teaching table; add `"relation": "…"` to a referee to write it yourself.
- **Research rows** show each project's `short` line from `content/projects/<slug>.json`; 

### Photos or videos in Beyond the Lab
1. Put the originals (photos and `.mp4` videos) in `images/life/<album>/raw/`, e.g. `images/life/lux-summer-2026/raw/`.
2. Run `python3 tools/photos.py life <album>`. Each photo becomes `NN.webp` plus a medium `NN-mid.webp` and a small `NN-thumb.webp` (each screen loads only the size it needs);
   videos are copied as they are (they play muted, on a loop). A new album is added at the bottom of
   `content/life.json`; adding to an existing album appends to it. Originals in `raw/` are never published.
3. In `content/life.json` → `life.albums`, adjust the album. Albums show top to bottom in the order listed:
   - `title`; `where` and `year` (both optional) show under the title and in the viewer;
   - `mark` a big faint word by the title, or `"icon": "volleyball"` for an outline drawing;
   - `accent` its colour; `tone` `light`, `tint` or `dark` for the band; `layout` `"right"` puts the big photo on the right;
   - per item: `"hero": true` makes a big tile, `"wide": true` a double-width one (good for videos), `caption` replaces the default caption.
     Tall photos get a tall tile automatically. Reorder items to reorder tiles.
4. Run `python3 tools/build.py`.

Or drop the files in `new content dump/` and ask Claude to sort them.

### A resource (notes, documents)
1. Put the file in `resources/files/notes/`, `docs/` or `other/`.
2. Add it to that category in `content/resources.json`:
   `{ "title": "PH 309 notes", "kind": "Notes", "meta": "Autumn 2026", "file": "resources/files/notes/ph309.pdf", "desc": "Chapters 1–6." }`
   Use `"url"` instead of `"file"` for a Google Drive link; add `"project": "<slug>"` to link a project page.
   A new category is a new block in `categories` (`id`, `title`, `blurb`, `items`).
3. Run `python3 tools/build.py`; it warns about files in `resources/files/` you haven't listed.

### A rover figure
Save the `.webp` in `images/rover/`, add it to the section's `figures` in `content/rover/page.json`
(with `w`/`h` = its pixel size and a caption), and put its name (without `.webp`) into one of the `rows`.
Each row shares one height, so 2–4 images per row look best. A new competition goes in `missions`
and a new role in `roles`, both in `content/rover/team.json`.

### Everyday changes
| I want to… | Edit |
|---|---|
| Change my bio, interests, email, links | `content/site.json` → `person`, `links` |
| Change the "Now" line under my name | `content/site.json` → `person.now` |
| Change "What I'm doing this semester" | `content/home.json` → `now` |
| Change the footer date | `content/site.json` → `updated` |
| Rename a menu item | `content/site.json` → `text.nav` |
| Update the CV | replace `Atharv_Maheshwari_CV.pdf` in the top folder (keep the name) |
| Change any heading, button or note | the page's `text` block (table in section 2) |

---

## 4. Where everything is

```
content/                    words and lists (section 2)
  projects/_template.json     copy this to start a project
images/
  web/                        headshot and portraits
  projects/<slug>/            project figures; originals in raw/ (not published)
  rover/                      rover photos and report figures
  life/<album>/               Beyond the Lab photos and videos; originals in raw/ (not published)
models/rover/               3D models for the rover page (made by tools/cad)
resources/files/            PDFs for the Resources page (notes/, docs/, other/)
Atharv_Maheshwari_CV.pdf    the CV everyone downloads

index.html, academics/, projects/, rover/, resources/, life/, contact/, 404.html
                            the page shells; projects/<slug>/ pages are made by tools/build.py
assets/css/, assets/js/     styles and scripts (site.js: header, footer, loading content; one script per page;
                            cad.js 3D viewer; viz/ interactive figures: braille.js and saddle.js are in use)
tools/build.py              run after every change (section 1); also writes sitemap.xml
tools/edit.py + tools/editor/  edit the site by double-clicking it (section 1)
tools/copyright.py, icons.py, redirects.py   copyright in photos · site icons · old /homepage/ forwarding
tools/photos.py             photos for Beyond the Lab and project pages (section 3)
tools/templates/            the shell used for new project pages
tools/cad/                  builds the 3D models from the CAD export
_archive/                   old versions and the original brief; not linked
private/                    reports, papers, slides, CAD source; git-ignored, never published
new content dump/           inbox: drop new material here and ask Claude to sort it
```

What is not in `content/`: the line drawings and the labels inside interactive figures (symbols like Nb, Al, ω, Ω,
slider units and live readouts) are part of the drawings in `assets/js/figures.js` and `assets/js/viz/`.

---

## 5. Preview and publish

The pages load JSON, so open them through a local server, not by double-clicking:
```
python3 -m http.server 8000      # from the repo folder, then open http://localhost:8000/
```
Run `python3 tools/build.py`, then publish by pushing to the `Dec_2026` branch (the one GitHub Pages serves, from the repo root).

**Google.** The build also writes `sitemap.xml`, the list of every page Google should index (new projects are added
automatically). It's submitted once in Google Search Console (property `https://atharvmaheshwari.github.io/`,
Sitemaps → `sitemap.xml`); Google re-reads it by itself after that. Keep `googlecfc6e051f110cfbf.html` in the repo:
it proves to Google that the site is yours. The site's address is `links.site` in `content/site.json`.
The build also writes, into every page's `<head>`, its official address (the "canonical" tag, so Google never
treats `/projects/` and `/projects/index.html` as two pages) and its link-preview card: the page's title and
description plus one picture, `share.image` in `content/site.json` (now `images/og-home.jpg`, a 1200 × 630
screenshot of Home). To change the picture, replace that file or point `share.image` at another, and rebuild.

**Name and icon in search results.** Google takes the small site name and icon above a result from the domain's
root page, which is why the site lives at `https://atharvmaheshwari.github.io/` (repo `AtharvMaheshwari.github.io`).
Home carries the site's name in structured data, and every page links the real icon files (`favicon.ico`,
`favicon-192.png`, `apple-touch-icon.png`, drawn by `tools/icons.py`; delete them and rebuild to redraw).

**Old addresses.** The site used to be at `…github.io/homepage/`. The small GitHub repo `homepage` forwards every old
address to the same page at the root (`/homepage/projects/josephson/` → `/projects/josephson/`, the CV and images
too), so old links on LinkedIn, in the CV and in Google keep working. `python3 tools/redirects.py` makes it in
`../homepage-redirects/`; rerun and push that repo only if a new page should be reachable at an old address.

**Visits.** Every page carries a small GoatCounter counter (no cookies, so no consent banner). See the numbers at
https://atharvmaheshwari.goatcounter.com (private; log in with your GoatCounter account): visits per page, where
visitors came from, country, device. Visits from your local preview aren't counted. To stop counting your own visits
on the live site, open https://atharvmaheshwari.github.io/#toggle-goatcounter once in each browser you use.
The code is `analytics.goatcounter` in `content/site.json`; set it to `""` and rebuild to remove the counter.

**Copyright.** Every build writes the notice from `content/site.json → copyright` into the metadata of every photo
and video (EXIF and XMP for images, the © tags for .mp4), using `tools/copyright.py`. Only the metadata changes;
pixels are not re-compressed, and files that already carry the notice are skipped. The footer reads "All rights
reserved", and `LICENSE` in the repo states the terms. Keep the originals in `raw/` and `private/`: with their camera
data, they are the proof that the photos are yours.
The previous site is kept unchanged on the `Old_Nov_2026` branch.
All links are relative, so the site works at any address. The one exception is `404.html`, whose
`<base href>` the build sets from `links.site` in `content/site.json`.

---

## 6. Rover CAD views (`content/rover/cad.json`)

`chapters` is the list of views, in scroll order. Each view:

| Field | Meaning |
|---|---|
| `title`, `caption` | shown in the list beside the model |
| `file` | which model: `rover`, `hub` or `arm` |
| `root` | the assembly to show, as a pattern of its CAD name (spaces → `_`, dots removed: `ver8.2` → `ver82`) |
| `isolate` | `true` hides everything else in that model |
| `spin` | `true` turns the model 360° while scrolling instead of exploding it |
| `rotate` | `[x, y, z]` degrees to stand the model differently for this view (e.g. the gripper: `[90, 0, 0]`) |
| `mode` | how parts fly apart: `radial` (outwards), `axial` (along `axis`), `hybrid` (both) |
| `axis` | `x`, `y` or `z` for axial/hybrid |
| `depth` | how many levels of sub-assemblies to split (1 = only the top level) |
| `keepWhole` | pattern of parts never split further (bearings etc.) |
| `spread` | how far parts move (0.5 = a little, 1 = a lot) |
| `move` | per-part overrides: `"^Part": [x, y, z]` moves along a fixed direction; `"^Part": { "away": "^Other", "by": 1 }` moves it straight away from another part |
| `view` | camera direction `[x, y, z]` (y is up); `zoom` scales the distance |
| `labels` | `"pattern of part name": "Label text"`; remove the field for no labels |

Rebuilding the models from a new SolidWorks export (only needed when the CAD itself changes):
```
cd tools/cad && npm install        # once
node --max-old-space-size=10000 build.mjs "../../private/rover/cad/ver8.2.glb"
```
This writes `models/rover/{rover,hub,arm}.glb` with electronics removed (PCBs, IMU, limit switches, slip ring),
motors as plain grey shapes, and simplified, compressed meshes (~7 MB). Edit `REMOVE` / `MOTOR` in `build.mjs`
to change what is dropped or greyed. The raw export lives in `private/rover/cad/` (never published).
