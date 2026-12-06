---
name: Atharv Maheshwari
description: Personal site of a physics undergraduate. A cold, quiet lab notebook with one warm copper accent.
colors:
  cool-porcelain: "#f3f5f8"
  cool-porcelain-raised: "#e7ebf0"
  ink-light: "#1c232b"
  ink-2-light: "#36404b"
  muted-light: "#586370"
  rule-light: "#d4dae2"
  rule-strong-light: "#b3bcc7"
  warm-copper-light: "oklch(0.52 0.13 40)"
  cold-blue-charcoal: "#0e1318"
  cold-blue-charcoal-raised: "#151c23"
  ink-dark: "#eef1f4"
  ink-2-dark: "#c9d0d8"
  muted-dark: "#8f9aa6"
  rule-dark: "#222b35"
  rule-strong-dark: "#34404c"
  warm-copper-dark: "oklch(0.76 0.12 40)"
  warm-head-dark: "oklch(0.8 0.115 40)"
  cryo-blue: "oklch(0.62 0.12 235)"
  cold-glow-dark: "oklch(0.55 0.1 240 / 0.2)"
typography:
  display:
    fontFamily: "Newsreader, Iowan Old Style, Palatino Linotype, Georgia, serif"
    fontSize: "clamp(2.4rem, 6vw, 4.4rem)"
    fontWeight: 500
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Newsreader, Georgia, serif"
    fontSize: "clamp(1.6rem, 3.2vw, 2.2rem)"
    fontWeight: 500
    lineHeight: 1.15
    letterSpacing: "-0.01em"
  title:
    fontFamily: "Newsreader, Georgia, serif"
    fontSize: "1.3rem"
    fontWeight: 500
    lineHeight: 1.15
  body:
    fontFamily: "IBM Plex Sans, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.65
  lede:
    fontFamily: "IBM Plex Sans, system-ui, sans-serif"
    fontSize: "clamp(1.1rem, 1.8vw, 1.3rem)"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "IBM Plex Mono, ui-monospace, Menlo, monospace"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "0.08em"
    fontFeature: "\"zero\" 1"
  hud:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontWeight: 600
    letterSpacing: "0.02em"
rounded:
  hairline: "2px"
  tag: "3px"
  sm: "4px"
  card: "6px"
  pill: "999px"
spacing:
  gutter: "clamp(1.25rem, 5vw, 3rem)"
  section: "clamp(3rem, 8vw, 6rem)"
  maxw: "74rem"
  measure: "66ch"
  grid-cell: "40px"
components:
  button:
    backgroundColor: "transparent"
    textColor: "{colors.ink-dark}"
    rounded: "{rounded.pill}"
    padding: "0.6em 1.05em"
  button-hover:
    textColor: "{colors.warm-copper-dark}"
  button-solid:
    backgroundColor: "{colors.ink-dark}"
    textColor: "{colors.cold-blue-charcoal}"
    rounded: "{rounded.pill}"
    padding: "0.6em 1.05em"
  button-solid-hover:
    backgroundColor: "{colors.warm-copper-dark}"
    textColor: "{colors.cold-blue-charcoal}"
  icon-button:
    backgroundColor: "transparent"
    textColor: "{colors.ink-2-dark}"
    rounded: "{rounded.pill}"
    size: "2.4rem"
  tag:
    backgroundColor: "transparent"
    textColor: "{colors.muted-dark}"
    rounded: "{rounded.tag}"
    padding: "0.4em 0.6em"
  card:
    backgroundColor: "{colors.cold-blue-charcoal-raised}"
    rounded: "{rounded.card}"
  nav-link:
    textColor: "{colors.ink-2-dark}"
    rounded: "{rounded.pill}"
    padding: "0.45rem 0.7rem"
  site-header:
    backgroundColor: "{colors.cold-blue-charcoal}"
    height: "61px"
---

# Design System: Atharv Maheshwari

## Overview

**Creative North Star: "The Cryostat Notebook"**

A physicist's lab notebook kept at low temperature. The page is cold: a blue-charcoal ground, a faint ruled grid, a pale blue light coming from the top-right corner. Against that cold, one warm thing runs through every page, a copper accent, like the one copper wire in a dilution fridge. On the home page that copper literally cools to cryo blue as you scroll, 300 K down to 10 mK. Everything else stays quiet so that the work, the figures and the record carry the page.

The tone is exact rather than decorative. Headings are a bookish serif, body is a clean technical sans, and every date, code and reading is set in mono, as if copied off an instrument. Rules are hairlines; surfaces are flat; depth is a whisper. Dark is the default theme and light ("cool porcelain") is one toggle away; the visitor's choice is kept and never switched automatically.

Density is that of a well-kept record: generous margins, a 74rem column, prose held to 66ch, tables set like a journal's (heavy rule top and bottom, hairlines between rows).

**Key Characteristics:**
- Cold blue-charcoal ground with a 40px lab grid and glow that fade out from the top-right corner.
- One warm accent (copper, hue 40) for links, highlights, active states and section headings.
- Serif headings, sans body, mono for every date, code, unit and label.
- Hairline rules and flat surfaces; shadows only on lift.
- Text lives in `content/`; the design never hard-codes words.

## Colors

A cold, nearly monochrome blue-grey world with a single warm copper accent. Blue stays minimal: it lives in the background light and grid, and on Home's cooling.

### Primary
- **Warm Copper** (`--accent`, hue 40): links on hover, the active nav underline, timeline dots, arrows (→ ↗), focus rings, selection. A brighter copper-orange in dark mode, a deeper copper in light mode. Its sibling **Warm Head** (`--warm-head`) tints every section `h2`.
- **Cryo Blue** (hue 235): the cold end of the home page's cooling. The accent's `--hue` slides from 40 to blue as the visitor scrolls Home; the thermometer rail runs copper → cryo blue. Nowhere else.

### Neutral
- **Cold Blue-Charcoal** (dark paper): the default page ground. **Raised** for cards and bands.
- **Cool Porcelain** (light paper): the light-theme ground. **Raised** for cards and bands.
- **Ink / Ink-2 / Muted**: three text steps: headings and key text, body and secondary text, meta (dates, captions, labels).
- **Rule / Rule-strong**: hairline dividers, and stronger borders for buttons and hovered cards.
- **Cold Glow** (`--glow`): the pale blue light pooled in the top-right corner behind every page.
- **Gridline** (`--gridline`): the 1px lab grid, ~5–7% opacity.

### Named Rules
**The One Warm Wire Rule.** Copper is the only warm colour on the page. It marks what is live (links, the current section, the cursor of attention) and never fills large areas.

**The Minimal Blue Rule.** Blue is atmosphere, not ink: the corner glow, the grid, and Home's cooling. Text, labels and tags don't turn blue. (A site-wide "blue for information" scheme was tried in Dec 2026 and rejected.)

**The Corner Light Rule.** The grid and the glow both start in the top-right corner and fade away from it (masked over the first ~1150px). They scroll with the page; the header repaints the same grid so the lines never break.

**The Locked Theme Rule.** Dark is the default. The toggle switches to light and that choice is kept; nothing switches theme automatically.

## Typography

**Display Font:** Newsreader (with Iowan Old Style, Palatino, Georgia)
**Body Font:** IBM Plex Sans (with system-ui)
**Label/Mono Font:** IBM Plex Mono (slashed zero on)
**HUD Font:** Barlow Condensed, only on Rover, project cards and album marks

**Character:** A scholarly serif for what you'd read aloud, a precise sans for what you read, and mono for what you'd measure. Together they read as a journal page with an instrument's readout beside it.

### Hierarchy
- **Display** (500, clamp(2.4rem → 4.4rem), 1.15, −0.02em): one `h1` per page.
- **Headline** (500, clamp(1.6rem → 2.2rem)): section `h2`s, tinted Warm Head.
- **Title** (500, 1.3rem): `h3` for items: research rows, timeline entries, cards.
- **Lede** (clamp(1.1rem → 1.3rem), 1.55, Ink-2): the opening paragraph under an `h1`, held to 66ch.
- **Body** (400, 1.0625rem, 1.65): all running text.
- **Label** (mono 500, 0.75rem, +0.08em, uppercase): eyebrows, table heads, category names, the footer.

### Named Rules
**The Readout Rule.** Every date, course code, GPA, unit and temperature is set in mono. Prose never is.

**The No Numbers Rule.** Sections are not numbered (no 01 / 02 …) unless the sequence itself carries meaning.

## Layout

One centred column, `max-width: 74rem` plus a fluid gutter (`clamp(1.25rem, 5vw, 3rem)`). Sections breathe with `clamp(3rem, 8vw, 6rem)` of vertical padding and a hairline between them. Prose and ledes stop at 66ch.

Long-form record pages (Academics & Research) use a two-column section grid: a 14rem sticky heading on the left, the content on the right, with a sticky, opaque section bar under the site header that tracks the scroll. Tables run full width of the content column.

The site header is sticky (61px reserved so nothing jumps while text loads), translucent with a blur. Below 880px the nav collapses into a menu button with a full-width drop panel. Common breakpoints: 880 (nav), 860 / 820 (two-column grids collapse), 600 / 560 (rows stack), 420 (single column).

## Elevation & Depth

Flat by default. Depth comes from tone (raised paper on cards and bands), hairline rules, and the corner glow, not from shadows. One soft shadow (`--shadow`) appears only in response to state: a hovered card, the open mobile menu, a hovered publication thumbnail. Paper grain (`--grain`, 4.5–6%) sits over everything at a fixed position.

### Shadow Vocabulary
- **Lift** (`0 1px 0 rgb(0 0 0 / .03), 0 8px 24px -12px rgb(15 30 50 / .18)` light; `0 1px 0 rgb(255 255 255 / .03), 0 10px 30px -14px rgb(0 0 0 / .65)` dark): hovered cards, the mobile menu panel.

### Named Rules
**The Flat-At-Rest Rule.** Surfaces are flat until touched. Hover may add the Lift shadow and a 1–2px rise; nothing floats at rest.

## Shapes

Mostly square. Hairline borders (1px) and gentle radii: 2–4px on tags, thumbnails and small marks; 6px on cards; fully round (999px) only on buttons, nav pills, icon buttons and the monogram. Timeline points are small rings (11px, 2px copper border). Tables use a heavier 1.5px Ink rule top and bottom, as in a printed journal.

## Components

Quiet and exact: hairline borders, pill buttons, small lifts on hover; nothing shouts.

### Buttons
- **Shape:** full pill (999px).
- **Default:** transparent, Rule-strong border, Ink text, 500 weight at 0.9375rem, padding 0.6em 1.05em.
- **Solid:** Ink fill with Paper text; the one primary action on a page (Download CV, Write to me).
- **Hover / Focus:** border and text go copper; Solid fills copper. Inner pages rise 1px on hover and press down to 0.985 scale. Focus is a 2px copper outline, 3px offset.
- **Icon button:** 2.4rem circle, Rule border, copper on hover (theme toggle, menu).

### Chips / Tags
- **Style:** mono 0.75rem, Muted text, 1px Rule border, 3px radius, no fill.

### Cards / Containers
- **Corner Style:** 6px.
- **Background:** raised paper, 1px Rule border.
- **Shadow Strategy:** Flat at rest; Lift and a 2px rise on hover when the whole card is a link.
- **Figure:** 16:10 frame with a hairline under it; photos zoom to 1.03 on hover.
- **Internal Padding:** 1.25rem.

### Navigation
- **Site nav:** pill links in Ink-2; hover gets a faint copper wash; the current page is Ink with a 2px copper underline (a 3px copper left bar in the mobile panel).
- **Section bar (record pages):** opaque, sticky under the header; Muted tabs, the current one Ink with a 2px copper underline; a small "CV ↗" pill at the right end. On phones it scrolls sideways and the current tab slides into view.
- **Footer:** mono 0.75rem, Muted, hairline above.

### Record rows (signature)
The Academics & Research list pattern: a full-width link row with a serif title, a meta line (kind · supervisor · place), an optional one-line result, a mono date at the right and a copper arrow. Hover tints the row with a faint copper wash and nudges the arrow right. Publications use the same row with a small first-page thumbnail on white paper at the left.

### Timeline (signature)
A vertical hairline with copper markers that carry meaning: **filled = ongoing, open ring = completed**, mono dates in a 9.5rem left column, serif titles; minor entries get a smaller grey ring and smaller type.

### Cooling readout (Home only)
A thermometer in the right margin on wide screens (copper → cryo blue rail, mono ticks lighting as passed), a small pill bottom-right on narrower ones.

## Do's and Don'ts

### Do:
- **Do** keep copper as the only warm colour, and use it for state and links, not fills.
- **Do** set every date, code, unit and reading in IBM Plex Mono.
- **Do** keep the grid and glow anchored to the top-right corner and fading away from it, in both themes.
- **Do** keep the fonts: Newsreader, IBM Plex Sans, IBM Plex Mono, and Barlow Condensed only where it already lives.
- **Do** take every word from `content/`; components render text, they never contain it.
- **Do** honour `prefers-reduced-motion`: entrances and hovers drop to none.

### Don't:
- **Don't** number sections (01 / 02 …) unless the order means something.
- **Don't** switch the theme automatically or follow the system once the visitor has chosen.
- **Don't** add a second accent hue, gradients on text, or coloured fills on large surfaces.
- **Don't** let anything float at rest: no resting shadows, no glassy cards.
- **Don't** show referees' email addresses or anything from `private/`.
