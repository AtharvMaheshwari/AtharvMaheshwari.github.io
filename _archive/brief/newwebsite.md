# Atharv Maheshwari — Personal Website (Project Brief)

This file is the handoff brief for building Atharv's new personal website. Read it fully before doing any work.

## Owner
- Atharv Maheshwari, 4th-year B.Tech + M.Tech (Engineering Physics, Quantum Science & Technology specialisation), IIT Bombay, minor in Electrical Engineering.
- Research interests: experimental condensed matter physics and quantum technology — superconductivity, the Josephson effect, mesoscopic systems, quantum materials, nanofabrication, low-temperature measurement.
- **Source of truth for all content: `assets/cv.pdf`** (the CV, "summer27" version). Every fact on the site must come from it.
- The old site (https://atharvmaheshwari.github.io/homepage/) is being replaced because it looks boring. It also lists some projects that aren't on the CV (see "Open decisions"). Where the two differ, the CV wins. For example, the GPA is **9.61**, not the old site's 9.63.

## Hosting & stack
- GitHub Pages, from Atharv's GitHub account. Keep the URL `atharvmaheshwari.github.io/...` (or the user site root, if he decides to).
- A static site. Prefer plain HTML/CSS/JS, or Astro if a component structure clearly helps. Ask Atharv before adding a framework.
- **Content is separate from layout.** All CV content goes in one data file (`content/cv.json` or `.yaml`), and each project has its own markdown or data file in `content/projects/`. Updating the site should mean editing text, not code.
- The site must stay fast on phones. Lazy-load anything heavy (3D models, video).

## Design direction (agreed)

### Global base design: formal, with a touch of creativity
- One calm design system across the whole site: an off-white "paper" background (plus a dark mode), serif headings, a clean sans-serif for body text, monospace for data (dates, temperatures, numbers), and **one accent colour**.
- Navigation and footer are identical on every page, so the site feels like one site even where individual pages have their own themes.
- The overall design should **not** be heavily influenced by the projects. Project-specific themes are allowed **only on individual project pages**.
- Avoid generic, template-looking layouts. Keep left and right margins even, never let text crowd the screen edge on phones, leave no large empty gaps, and never clip text or images.

### Signature element: "Cooling down" (home page; optional elsewhere)
- A small temperature readout or bar drops from **300 K → ~10 mK** as the visitor scrolls the home page.
- The accent colour shifts slowly from warm to cool along with it.
- Keep it subtle, a touch and not a gimmick. Respect `prefers-reduced-motion`.

## Pages

### 1. Home (`/`): formal + cooling touch
- Name, a one-line descriptor, research interests, and links (CV download, email, GitHub, LinkedIn).
- A row of quick stats, for example GPA 9.61/10, ERC 2025 2nd place, a sphere trapped for 280 s, ₹1.7M+ raised.
- Three featured research cards: Unconventional Josephson Effect (IITB), Symmetry-Resolved Phonons (Luxembourg), and Ion Trap Mechanical Analog (IITB).
- A clear, distinct button to **Engineering → Mission Control**.

### 2. Academics & Research (`/academics`): formal, "paper" style
- Laid out like a physics paper: numbered sections (§1, §2…), captioned figures ("Fig. 1: …"), and footnote-style details.
- Sections: Education, Research Experience (including the Nanofabrication Training), Key Projects (Topological Bands, Star Clusters), Technical Skills (instruments, software, languages), Key Courses, Teaching Assistantships (4 courses), Journal Club, Honors & Achievements (JEE ranks, NTSE, NIUS).
- **Do not show the references' email addresses publicly.** They stay on the PDF only.

### 3. Mission Control (`/mission-control`): bold, a different look
- Dark, cinematic heads-up-display style, with big type and a "mission patch" badge for each project or competition.
- A mission log timeline: URC 2023 (1st among Indian teams) → IRC 2023 Astrobiology (1st) → ERC 2025 (2nd) → Overall Team Lead 2026. Also the SSEA 2026 paper (TU Munich).
- Roles: Senior Design Engineer (Robotic Arm), Mechanical & R&D Lead, Overall Team Lead (budget, sponsors: PCB Power India, OnlyScrews, Protospace Mfg USA, Intel).
- **CAD showcase (key feature):** scroll-driven, step-by-step **exploded views** of CAD assemblies: the 5-DOF robotic arm, the zero-backlash cycloidal gearbox, the strain-wave gearbox, the differential / 4-bar linkage, and the multilayered gearbox.
  - Each step moves parts apart along set vectors, shows labels, and has a one-line caption (for example "Step 3: Zero-backlash cycloidal stage").
  - Atharv exports the models from SolidWorks or Fusion 360 as **GLB**, one mesh per part. Use three.js or `<model-viewer>`.
  - Keep each model under about 5 MB (decimate the meshes). On phones, show a still poster image first and load the 3D only when tapped.
  - Fallback: if a model is too heavy, use a rendered video or an image sequence of the same explode sequence, scrubbed by scroll.
- Also on this page: the Braille reader (8-dot, electromagnetic actuation, low-cost).

### 4. Project pages (`/projects/<slug>`): one shared layout, each with its own theme
- **Every project page uses the same structure:** summary, supervisor & dates, my role, method, results, links (Docs). Only the visual "skin" changes. The global navigation and footer always stay the same.
- Theme ideas:
  - Unconventional Josephson Effect → a chip / cryostat feel, with a planar Nb-Al-Nb junction diagram
  - Symmetry-Resolved Phonons → a crystal lattice background and a 3D phonon band visual
  - Ion Trap Analog → an **interactive rotating saddle** (spin it and see whether the ball stays trapped)
  - Star Clusters (GIT data) → a night sky with an H-R diagram
  - Topological Band Models → a honeycomb lattice with Berry curvature colours (a small Haldane-model toy is optional)

### 5. Life & Contact
- Hobbies (trekking in the Sahyadris, guitar, volleyball; the 2nd place in the Institute Volleyball League is on the CV), Physics Bazinga (3rd), Astrophysics GC (2nd), the MUN Vice-Chair role.
- Contact: email(s), GitHub, LinkedIn, CV download.

## Build order
1. Base design system: colours, type, spacing, nav/footer, dark mode. Then the **Home page** with the cooling-down effect.
2. Academics & Research page.
3. Mission Control, starting with **one** CAD explode sequence (the robotic arm) as a proof of concept.
4. Project pages: build the shared template first, then one theme at a time.
5. Life & Contact.
6. QA (below), then deploy.

## Tools & QA
Atharv plans to use these Claude Code plugins/skills. Use them if they're installed:
- **Taste Skill** (https://www.tasteskill.dev/): during the build, to avoid generic layouts and to check pages at desktop, tablet and phone widths.
- **Image to Code** (taste-skill repo): when Atharv supplies screenshots of sites he likes.
- **awesome-design-md** (https://github.com/VoltAgent/awesome-design-md): style references. Possible starting points: an editorial style (WIRED / The Verge) for the formal pages, and SpaceX / NVIDIA for Mission Control. Use them for inspiration only, never to copy a brand.
- **Web Design Guidelines** (vercel-labs/agent-skills): a final accessibility and UX audit.
- **Playwright CLI** (https://github.com/microsoft/playwright-cli): screenshot every page at phone (390px), tablet (768px) and laptop (1440px) widths before each deploy.

Accessibility minimums: semantic HTML, alt text, sufficient contrast in both themes, keyboard navigation, `prefers-reduced-motion` respected, and nothing essential hidden behind an animation.

## Assets needed from Atharv
1. `assets/cv.pdf` (the latest CV)
2. CAD exports (GLB, or STEP to convert) for the arm and gearboxes
3. Photos: a headshot, the rover, the lab / cleanroom (if allowed), the saddle setup, trekking
4. Docs links for each project (the CV has "Docs ↗" links)

## Open decisions (ask Atharv)
- The old site has projects that **aren't on the CV**: Nonlinear Resonances in Qubit Protection (Prof. Sudhir Jain; NIUS), Surface States in Periodic Potentials, the Electronic Circuit Equivalent of a Mechanical Impacting System, Grover's Search in Qiskit, the Gyroscopic Motion Controller, and the fuller Braillify write-up. Should they go in an "Earlier work" section, or should the site stick strictly to the CV?
- Should the new site replace `/homepage/` or live at the root user site?
