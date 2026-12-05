# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

A broad audience, all arriving to find out who Atharv Maheshwari is:
- Professors and admissions committees for PhD and MS programmes, and labs hiring research interns. They usually come from the CV or an email and are judging research fit and ability.
- Recruiters, rover-team juniors, sponsors and collaborators.
- Friends and people who find the site through social media.

The site has to work for a supervisor's two-minute check and for a friend's casual browse, on a laptop or a phone.

## Product Purpose

The personal website of Atharv Maheshwari: a fourth-year B.Tech + M.Tech student in Engineering Physics (Quantum Science & Technology) at IIT Bombay, with a minor in Electrical Engineering. It replaces an older site that looked boring.

Success means a visitor leaves believing four things:
1. **A serious experimentalist.** Hands-on research in superconductivity and the Josephson effect, with nanofabrication and low-temperature measurement skills.
2. **A builder and leader.** Team Lead of the IIT Bombay Mars Rover Team (co-leading 40 members), who designs and builds real hardware.
3. **A real person.** Volleyball, camps, competitions and friends: someone people would enjoy working with.
4. **Easy to reach.** The CV and email are always one step away.

## Positioning

The site pairs experimental condensed-matter research with hands-on engineering leadership of a semi-autonomous Mars rover prototype. It shows the work itself (project write-ups, an interactive exploded CAD of the rover, photos from events) rather than claiming it.

## Operating Context

- The site is published on GitHub Pages under `/homepage/` and previewed locally at `http://127.0.0.1:8765/homepage/`.
- Pages:
  - **Home:** a hero with "Now", what he's doing this semester, Key Projects and a rover card.
  - **Academics & Research:** education timeline, courses, skills, teaching, honours and referees.
  - **Projects:** academic research and technical projects, each with its own page.
  - **Rover:** an exploded CAD, role timeline, competitions, the SSEA paper and subsystem galleries.
  - **Resources.**
  - **Beyond the Lab:** event photo sections.
  - **Contact.**
  - **A 404 page** with a Snake game.
- Atharv keeps adding material (photos, videos, reports) through the `new content dump/` inbox, and it is sorted into the repo.

## Capabilities and Constraints

- **Static site:** plain HTML/CSS/JS. Content lives in `content/*.json`, so updates are made by editing text; the README is the editing guide.
- **Source of content:** the CV (`Atharv_Maheshwari_CV.pdf`) is the source of facts. Where it and the site differ, the CV is treated as correct unless Atharv states otherwise. For example, he corrected the IRC Astrobiology result to 2025.
- **Rover wording:**
  - Use "Team Lead of MRT" or "co-leading 40 members". Never "one of three Team Leads". Never mention a "5 kg arm".
  - Agni is a semi-autonomous Mars rover prototype with 4-wheel explicit steering and onboard life-detection tests on soil.
- **Must stay fast on phones.** Heavy items (3D models, video, full-size photos) load lazily or on demand.
- **Undecided:** a publications/conferences section will be added once there is something to list.

## Brand Commitments

- Name as shown: "Atharv Maheshwari", with "AM" as the monogram.
- Voice: plain, precise and first-person where personal. Captions are simple and exact, and there are no inflated claims.
- Atharv owns the copyright of the rover CAD shown on the site.

## Evidence on Hand

- **CV:** `Atharv_Maheshwari_CV.pdf`. GPA 9.61/10.
- **Project write-ups:** `content/projects/*.json`, with figures in `images/projects/`.
- **Rover:**
  - CAD models: `models/rover/*.glb`, built from the private source.
  - Figures from the team's SDDR report: `images/rover/`.
  - SSEA 2026 paper (TU Munich): https://mediatum.ub.tum.de/1857591, with a snapshot of its first page at `images/rover/ssea-paper.webp`.
- **Competition results:**
  - URC 2023: 1st among Indian teams.
  - IRC 2025 Astrobiology Expedition Mission: 1st.
  - ERC 2025: 2nd.
- **Event photos and videos:** `images/life/<event>/` (Volleyball, NIUS camp, IRC 2025). Luxembourg/Switzerland summer internship and friends albums are still to come.
- **Referees' faculty pages:** listed in `content/academics.json`.
- **Not available, do not invent:** testimonials, publications beyond the SSEA paper, and photos for events not yet supplied.

## Product Principles

1. **Show the work, then say less.** Real figures, CAD and photos carry the case. Text stays short and factual.
2. **Every audience finds its door fast.** A professor reaches research and the CV in one step, and a friend reaches the photos in one step.
3. **True to the record.** Facts follow the CV and Atharv's corrections. Nothing is embellished.
4. **Editable by hand.** Any change of content should mean editing a JSON file or dropping files in the inbox, not code.
5. **Private stays private.** Reports, papers in progress and the CAD source never go public.

## Accessibility & Inclusion

No specific standard was set. The site keeps reduced-motion fallbacks, keyboard-usable viewers and dialogs, and readable text sizes (nothing below 0.75rem).

## Privacy

- Private reports, papers in progress, PH582 reports and the CAD source (`private/`) must never be published.
- Links to referees' public faculty pages are fine. Referees' email addresses are not shown.
