---
name: family-story-monograph
description: >-
  Use this skill whenever creating, refactoring, migrating, or reviewing a
  family chronicle / dynasty story page under `app/stories/` (such as Amzallag,
  Pudlowski, Eissenstat, Elbaz, or any new family story). Defines the canonical
  5-Act Warm Archival Monograph UI, UX, mobile flow, CSS architecture, and
  research-sync standard modeled on the Elbaz & Zenou reference implementation.
---

# Family Story Monograph Standard (Elbaz Reference Architecture)

The **Elbaz & Zenou** family chronicle (`app/stories/elbaz-story-view.tsx` and `app/stories/elbaz/*`) is the canonical UI/UX, content-structure, and engineering standard for all family story pages in this repository.

When refactoring an existing family story (`amzalag`, `podlowski`, `eissenstat`) or authoring a new one, follow this specification rather than the legacy 5-tab layout or ad-hoc `globals.css` classes.

---

## 1. Core Experience Principles

1. **Continuous Editorial Scrollytelling (No Hard Tab Switching)**:
   - Present the family chronicle as one cohesive, magazine-grade vertical monograph instead of hiding sections behind 5 disconnected tabs.
   - Preserve legacy `?story=<id>&tab=<section>` deep-link compatibility by smoothly scrolling to the matching section anchor (`#...-chapters`, `#...-atlas`, `#...-directory`, `#...-memorial`) on mount when `activeTab !== "overview"`.
2. **Story First, Zero Preamble Bloat**:
   - Move the narrative chapters directly to the front right after the opening hero card and sticky rail.
   - Never repeat the same historical beat across multiple sections (e.g., do not duplicate a memorial chapter's essay in a separate Memorial Hero Banner, and do not repeat geographic stations in both "Origin Hubs" cards and a separate Atlas).
3. **Start Cleanly at the Top**:
   - **Never** call `Element.scrollIntoView()` on initial component mount (it hijacks vertical window scroll). For horizontal pill/station rails, skip initial mount and use container-only `container.scrollTo({ left, behavior: "smooth" })`.
4. **Bilingual & Symmetrical RTL/LTR**:
   - Support Hebrew (`dir="rtl"`) and English (`dir="ltr"`) seamlessly using CSS logical properties (`padding-inline`, `margin-inline`, `border-inline-start`, `inset-inline-end`) and `renderBidiText` / `renderWithLinks`.

---

## 2. Canonical 5-Act Information Architecture

Every family story page must follow this exact 5-act sequence:

### Act 1 — Unified Opening Hero Card + Sticky Monograph Rail
- **Single Unified Parchment Card** (no stacked hero + separate video box + separate verdict box):
  - **2-Column Desktop Grid**: `grid-template-columns: minmax(0, 0.95fr) minmax(420px, 1.45fr)` so the 16:9 media (animated timeline video or cover illustration via `StoryHeroMedia`) dominates ~60% of the card width, edge-to-edge (`padding: 0; overflow: hidden`).
  - **Copy Column**: Concise inline eyebrow (dot + text, no cramped wrapping pill), `Frank Ruhl Libre` `h1`, subtitle, and a crisp 1–2 sentence thesis (`leadVerdict`) with an inline-start accent border. **Do not** place redundant section-shortcut buttons inside the hero card—the sticky rail directly below handles navigation.
  - **Bottom 4-Column Stat Ledger**: Hairline-divided 4-column summary bar along the bottom of the card (2×2 on tablet/phone).
- **Sticky Monograph Rail (`monograph-rail.tsx`)**:
  - Top continuous reading-progress bar (`scrollY` ratio).
  - **5 concise section pills** tracked via deterministic scroll-position spy (`Story`, `Atlas`, `Dynasty`, `Sources`, `Memory`).
  - Inline segmented reading-scale control (`א-` / `א` / `א+` or `A-` / `A` / `A+`) on both desktop and mobile, scaling `--mono-scale-factor` across prose, sources, atlas, and cards.

### Act 2 — The Story First (Continuous Narrative Chapters)
- **Quick Chapter Jump Strip**: Single-row horizontal scrollable chapter anchors (`פרק א׳`..`ו׳`).
- **Editorial Chapter Spreads**:
  - Header with chapter badge, era, location pin, and `StoryChapterStamp`.
  - 2-column body grid: readable prose (`max-width: 70ch`, scalable via `readingScale`) paired with a curated heritage illustration plate (`aspect-ratio: 16/10`).
  - Expressive serif pull-quote with citation and a compact Key Highlights grid.
  - **Inline Etymology Footnotes**: Fold surname etymologies into Chapters 1–2 as compact archival `<aside>` notes where those names first appear—do not create a standalone Etymology section.
  - **Inline Personal Biography Pills**: Link directly to relevant `/stories/people/[slug]` biographies right at the foot of the chapter where those figures appear.
  - **Memorial Chapter Treatment**: Chapters marked `isMemorial: true` use a solemn dark-parchment / candlelight surface (`#2a1818 → #1d1212`) with an optional year/numeral `emphasis` callout.

### Act 3 — Unified Geographic Journey & Atlas
- Quick station filter pills directly in the section header synchronized with the calibrated `GeoAtlas` (`StoriesAtlasMap` + station detail card).
- Absorbs geographic origin summaries rather than duplicating them in a separate "Origin Hubs" band.

### Act 4 — Dynasty Tree, Unified People & Collapsible Sources
- **Interactive Lineage Diagram (`interactive-lineage.tsx`)**:
  - Multi-generation convergence SVG wrapped in `ResponsiveSvgScroll` with `defaultFitOnMobile`.
  - Every ancestor node is clickable and keyboard-accessible (`role="button"`, `tabIndex={0}`, `Enter`/`Space`), opening the figure's `StoryModal`.
- **Unified Figures & Personal Biographies Grid (`archive-directory.tsx`)**:
  - Combine founding portraits, personal biographies, and the figures roster into **one** searchable, filterable grid—never maintain 3 separate lists of the same people.
  - Include a **`📜 Full Biographies (N)`** filter chip alongside generation filters.
  - Render real portraits (`storyPortraits[f.key]`) inside cards and show direct `📜 Full Bio` links on figures with a `storySlug`.
  - Show the first **6 figures** initially when unfiltered, with a **"Show all N figures"** toggle to prevent mobile scroll fatigue.
- **Name Continuity Lab**: Interactive generational naming-chain selector.
- **Collapsible Sources Drawer**:
  - Render verified archival & oral-history sources inside a `<details>` accordion that is **closed by default** (no `open` attribute).
  - Every online archival record, NLI manuscript/book, BillionGraves record, or testimony must include its verified clickable `url` (`target="_blank" rel="noopener noreferrer"`).

### Act 5 — Living Memory & Cross-Story Epilogue
- **Memorial Sanctuary (`memorial-sanctuary.tsx`)**:
  - Dark candlelight surface with a **compact tribute header** (links to key martyr/memorial biographies and official dossiers—never repeating a memorial chapter's paragraphs).
  - **Documented Ancestral Tombstones Gallery**: Surface real tombstone photos from `PERSON_STORIES_CATALOG` with a click-to-enlarge Lightbox (`StoryModal`).
  - **Yahrzeit Calendar**: Chronological grid of all verified yahrzeits (Hebrew date, name, Gregorian date, plot).
  - **Compact Burial Grounds Strip**: 4-column (scrollable on phone) concise cemetery summary cards.
- **Cross-Story Union Bridge Epilogue**: Connects the dynasty to its partner chronicle (`onSwitchStory`) and the live interactive Family Tree (`/?person=...`).

---

## 3. Visual Design System & Scoped Styling

- **Never add story-specific rules to `app/globals.css`**. Create a dedicated CSS Module per story (or shared monograph base) under `app/stories/<family>/<family>-monograph.module.css`.
- **Typography**:
  - Display headings (`h1`, `h2`, `h3`), stat numerals, chapter badges, and pull-quotes: `var(--font-display-serif), Georgia, serif` (`Frank Ruhl Libre`, loaded in `app/layout.tsx`).
  - Body prose: `Heebo, system-ui, sans-serif` with `line-height: 1.82` and `.scaleSm` / `.scaleMd` / `.scaleLg` CSS custom property modifiers.
- **Theme Token Contract** (swap these per family while keeping layout & surfaces identical):

| Family | Theme | `--mono-accent` | `--mono-gold` / Secondary | `--mono-paper` / Ground |
| :--- | :--- | :--- | :--- | :--- |
| **Elbaz & Zenou** *(Reference)* | `warm` | `#9A471E` (Atlas Terracotta) | `#B8832E` (Ghardaïa Ochre) | `#FAF6EE` (Warm Sandstone) |
| **Amzallag & Chriqui** | `cobalt` | `#1E4D7B` (Casablanca Cobalt) | `#C28B37` (Moroccan Brass) | `#F5F8FC` (Cool Parchment) |
| **Pudlowski** | `slate` | `#334155` (Archival Slate) | `#B45309` (Amber Candle) | `#F6F7F9` (Archival Linen) |
| **Eissenstat** | `emerald` | `#1F5C48` (Heritage Emerald) | `#B8832E` (Warm Gold) | `#F4F8F6` (Sage Parchment) |

---

## 4. Mobile UX Checklist (`<= 640px`)

Every family story must meet these phone ergonomics standards:
- **Sticky Rail**: Concise section pills with edge-fade mask + compact segmented `א-` / `א` / `א+` control.
- **Image-First Chapters**: On phones, set `.chapterPlate { order: -1; }` so each chapter opens visually above the prose.
- **Clean Hebrew Wrapping**: Reset floated `::first-letter` drop-caps on `<= 640px` (`float: none; font-size: inherit;`) to prevent awkward RTL line gaps or niqqud clipping.
- **Horizontal Snap Carousels**: Multi-card collections (`tombstoneGrid`, `yahrzeitGrid`, `cemeteryStrip`, etc.) switch to `display: flex; overflow-x: auto; scroll-snap-type: x mandatory;` with `flex: 0 0 84%` cards and a visible `1 / N` + dot pagination indicator.
- **Wide Diagrams**: Open `ResponsiveSvgScroll` in readable zoomed/scrollable mode by default with edge-fade cues and an action-labeled `"Fit to screen"` toggle (never `defaultFitOnMobile` shrinking nodes below 44px).
- **Chapter Jump Grid**: Wrap chapter jump pills in a 3-column grid (`repeat(3, minmax(0, 1fr))`) on phones so Chapter 6 is never hidden off-screen.
- **Non-Nested Person Cards & Stacked Sources**: Keep card-open button and biography link as siblings (never nested); render sources as stacked single-column cards ≥15px.

---

## 5. File Structure & Verification Checklist

### Recommended Module Layout
```text
app/stories/<family>-story-view.tsx          # Orchestrator (preserves StoryViewProps & ?tab= deep links)
app/stories/<family>/
  ├── <family>-monograph.module.css          # Scoped CSS Module & theme tokens
  ├── <family>-media-map.ts                  # Maps chapters → local images, bio slugs, tombstones
  ├── <family>-media-map.test.ts             # Verifies every image exists on disk & every slug resolves
  ├── monograph-rail.tsx                     # Sticky scroll-progress rail & text scale
  ├── narrative-chapters.tsx                 # Continuous chapters + inline etymologies & bio pills
  ├── interactive-lineage.tsx                # Clickable SVG tree
  ├── archive-directory.tsx                  # Unified people grid, name chains & collapsible sources
  └── memorial-sanctuary.tsx                 # Compact tribute, tombstone lightbox, yahrzeits & cemeteries
```

### Mandatory Pre-Finish Checks
1. **Research Sync**: Cross-check all dates, yahrzeits, children counts, burial plots, and source URLs against `lib/person-stories/` and `research/`. Log any factual updates in `research/changelog.json`.
2. **HE/EN Parity**: Keep `lib/<family>-story-data.ts` and `lib/<family>-story-data-en.ts` structurally identical and passing Zod validation.
3. **Run All Validators**:
   ```bash
   npm run validate:research
   npm run typecheck
   npm test
   npm run build
   ```
