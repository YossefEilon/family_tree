---
name: family-story-monograph
description: >-
  Use this skill whenever creating, refactoring, migrating, or reviewing a
  family chronicle / dynasty story page under `app/stories/` (such as Amzallag,
  Pudlowski, Eissenstat, Elbaz, or any new family story). Defines the canonical
  5-Act Warm Archival Monograph UI, UX, mobile flow, CSS architecture, and
  research-sync golden standard modeled on the Elbaz & Zenou implementation.
---

# Family Story Monograph Standard (Elbaz Golden Standard)

The **Elbaz & Zenou** family chronicle (`app/stories/elbaz-story-view.tsx` and `app/stories/elbaz/*`) is the **golden standard** UI/UX, mobile ergonomics, content-structure, and engineering architecture for all family story pages in this repository.

When refactoring an existing family story (`amzalag`, `podlowski`, `eissenstat`) or authoring a new one, follow this specification rather than the legacy 5-tab layout or ad-hoc `globals.css` classes.

---

## 1. Core Experience Principles

1. **Continuous Editorial Scrollytelling (No Hard Tab Switching)**:
   - Present the family chronicle as one cohesive, magazine-grade vertical monograph instead of hiding sections behind 5 disconnected tabs.
   - Preserve legacy `?story=<id>&tab=<section>` deep-link compatibility by smoothly scrolling to the matching section anchor (`#...-chapters`, `#...-atlas`, `#...-directory`, `#...-memorial`) on mount when `activeTab !== "overview"`.
   - **Post-Hydration URL Hash Deep-Linking**: Because story views hydrate on the client after `?story=<id>` resolution, always include a post-mount `useEffect` + `hashchange` listener that resolves `window.location.hash` (e.g., `#<family>-ch2`, `#<family>-atlas`, `#<family>-sources` — opening the collapsible sources drawer first when targeted) once chapters are in the DOM. Always **skip** `sessionStorage` scroll restoration whenever `window.location.hash` is non-empty.
2. **Story First, Zero Preamble Bloat**:
   - Move the narrative chapters directly to the front right after the opening hero card and sticky rail.
   - Never repeat the same historical beat across multiple sections (e.g., do not duplicate a memorial chapter's essay in a separate Memorial Hero Banner, and do not repeat geographic stations in both "Origin Hubs" cards and a separate Atlas).
3. **Start Cleanly at the Top**:
   - **Never** call `Element.scrollIntoView()` on initial component mount unless resolving an explicit URL hash or `?tab=` deep link (otherwise it hijacks vertical window scroll). For horizontal pill/station/name-selector rails, skip initial mount and use container-only `container.scrollTo({ left, behavior: "smooth" })`.
4. **Bilingual & Symmetrical RTL/LTR**:
   - Support Hebrew (`dir="rtl"`) and English (`dir="ltr"`) seamlessly using CSS logical properties (`padding-inline`, `margin-inline`, `border-inline-start`, `inset-inline-end`) and `renderBidiText` / `renderWithLinks`.
   - Keep `document.title` synchronized on client-side locale (`HE`/`EN`) and active story changes.

---

## 2. Canonical 5-Act Information Architecture

Every family story page must follow this exact 5-act sequence:

### Act 1 — Unified Opening Hero Card + Sticky Monograph Rail
- **Single Unified Parchment Card** (no stacked separate hero + video box + verdict box):
  - **Single-Column Stacked Grid**: `grid-template-columns: minmax(0, 1fr); align-items: start;` with the copy column on top and the 16:9 media container (`.heroMediaCol`) centered beneath it (`width: 100%; max-width: 680px; margin-inline: auto; padding: 0; overflow: hidden;`).
  - **Unobstructed Hero Media (`StoryHeroMedia`)**: Render synchronized live video captions in a dedicated bar **below** the video frame (`.story-hero-caption-bar`), never overlaid on top of the video's baked-in illustration/timeline art. Keep all media controls (`Play music` / `Pause` / `Restart` / `CC`) on a single non-wrapping row on mobile (`>= 44px` height), and keep the transcript `<summary>` `>= 44px` tall.
  - **Copy Column**: Concise inline eyebrow (dot + text, no cramped wrapping pill), `Frank Ruhl Libre` `h1`, and subtitle only. **Do not** add a separate `leadVerdict` block or redundant section-shortcut buttons inside the hero card—keep the opening crisp and let the sticky rail directly below handle navigation.
  - **Bottom 4-Column Stat Ledger**: Hairline-divided 4-column summary bar along the bottom of the card (2×2 on `<= 960px` tablet/phone). Each cell is an interactive `<button>` that smoothly jumps to its matching section (e.g., lineage, atlas, key chapter, or opening the sources drawer).
- **Sticky Monograph Rail (`monograph-rail.tsx`)**:
  - Top continuous reading-progress bar (`scrollY` ratio).
  - **5 concise section pills** (`Story`, `Atlas`, `Dynasty`, `Sources`, `Memory`) with numeric `.railBadge` counts on desktop (hidden on `<= 640px`), tracked via deterministic scrollspy measured dynamically from the live rail bottom (`railRef.current.getBoundingClientRect().bottom + 28`), with a brief (~700ms) programmatic-scroll lock on pill tap so intermediate smooth-scroll frames never revert the active pill. Clicking `Sources` expands the collapsible sources drawer first (`onSelectSection`) and delays `scrollIntoView` by ~50ms.
  - **Live Chapter Indicator & Quick Picker**: While reading inside the narrative chapters, the active Story pill dynamically shows the current chapter + chevron (e.g., `פרק ב׳ ▾` / `Ch. 2 ▾`, without a count badge) and toggles an accessible dropdown menu (`role="menu"`) of all chapters for 1-tap chapter jumping (updating `window.location.hash` via `history.replaceState`).
  - **Responsive Reading-Scale Control**: Inline segmented `א-` / `א` / `א+` (`A-` / `A` / `A+`) on desktop (`> 640px`), collapsing into a single `44×44px` `א` / `A` popover button on the same single row on phones (`<= 640px`), scaling `--mono-scale-factor` across prose, sources, atlas, and cards.
  - **Dynamic Topbar-Aware Sticky & Anchor Offsets**: On desktop (`> 960px`), `.stories-shell > .topbar` is sticky at `top: 0`. Position `.railWrap` with `top: var(--mono-sticky-top)` and apply `scroll-margin-top: var(--mono-rail-offset)` to every anchor target (`.sectionBand`, `.chapterSpread`, `.lineageFolio`, `.sourcesDrawer`, `.memorialSanctuary`). In `MonographRail`, sync `--mono-sticky-top` (`topbarHeight + 8`, or `8` when not sticky) and `--mono-rail-offset` (`stickyTop + railHeight + 16`) on the parent `.monograph` element via `ResizeObserver` + `resize`. Provide CSS fallbacks (`0.5rem` / `5rem` base; `4.5rem` / `8.75rem` at `>= 961px`; `7.5rem` / `11.75rem` at `961px–1520px` for the wrapped two-row topbar; and `top: 0` with `--mono-rail-offset: 4.25rem` on `<= 640px`).

### Act 2 — The Story First (Continuous Narrative Chapters)
*(In UI eyebrows, the three main body sections are labeled Act I · Chapters, Act II · Atlas, and Act III · Dynasty, since the Hero is the opening card and Memorial uses the "Living Memory" eyebrow.)*
- **Quick Chapter Jump Strip**: Wrapping flex row of chapter anchors on desktop (`display: flex; flex-wrap: wrap;`), switching to a 3-column grid on phones (`פרק א׳`..`ו׳`).
- **Editorial Chapter Spreads**:
  - Header with chapter badge (`פרק ב׳` / `Chapter 2`), era, location pin, and `StoryChapterStamp`. **Strip duplicate chapter prefixes** (`פרק ב׳ · ` / `Chapter II · `) from the era eyebrow (`stripChapterPrefix`) so the chapter number is never repeated directly beside the badge.
  - 2-column body grid: readable prose (`max-width: 70ch`, scalable via `readingScale`) paired with a curated heritage illustration plate (`aspect-ratio: 16/10`).
  - Expressive serif pull-quote with citation and a compact Key Highlights grid (single-column on `<= 480px`, and odd last card spanning `grid-column: 1 / -1` in 2-column `481px–640px` layouts so no orphan column appears).
  - **Inline Etymology Footnotes**: Fold surname etymologies into Chapters 1–2 as compact archival `<aside>` notes where those names first appear—do not create a standalone Etymology section.
  - **Inline Personal Biography Pills**: Link directly to relevant `/stories/people/[slug]` biographies right at the foot of the chapter where those figures appear (using `<UiIcon name="stories" size="xs" />`, no emoji).
  - **Chapter Footer Navigation**: Include a `.chapterFooterNav` bar at the bottom of each chapter with `Previous` / `Next` chapter anchor links (`>= 44px` height) and directional arrows.
  - **Memorial Chapter Treatment**: Chapters marked `isMemorial: true` use a solemn dark-parchment / candlelight surface (`#2a1818 → #1d1212`) with an optional year/numeral `emphasis` callout.

### Act 3 — Unified Geographic Journey & Atlas
- Clean section header (eyebrow + title, **no** duplicate station filter pills in the header) above a bordered `.atlasFrame` wrapping the calibrated `GeoAtlas` (`StoriesAtlasMap`, its built-in station selector buttons, and the station detail card), controlled via `activeIndex` / `onSelectIndex`.
- Absorbs geographic origin summaries rather than duplicating them in a separate "Origin Hubs" band.

### Act 4 — Dynasty Tree, Unified People & Collapsible Sources
- **Interactive Lineage Diagram (`interactive-lineage.tsx`)**:
  - Multi-generation convergence SVG wrapped in `ResponsiveSvgScroll` with `diagramDir={isEn ? "ltr" : "rtl"}` and **without** `defaultFitOnMobile` (so it opens in readable zoomed/scrollable mode on phones; set `direction="ltr"` on the inner `<svg>` for predictable coordinate anchoring).
  - Every ancestor node is clickable and keyboard-accessible (`role="button"`, `tabIndex={0}`, `Enter`/`Space`), opening the figure's `StoryModal`.
- **Unified Figures & Personal Biographies Grid (`archive-directory.tsx`)**:
  - Combine founding portraits, personal biographies, and the figures roster into **one** searchable, filterable grid—never maintain 3 separate lists of the same people.
  - Include a results counter (`filtered / total`), search input with `matchesSearchQuery` (name, dates, burial, bio, relation), a `44×44px` clear (`✕`) button, inline `<mark>` match highlighting, a `"Matched in biography"` / `"נמצא בביוגרפיה"` badge when the query matches only inside `bio`/`rel`, and an empty-state reset button.
  - Include a **`Full Biographies (N)`** / **`ביוגרפיות מלאות (N)`** filter chip (no emoji) alongside generation filters.
  - Render real portraits (`storyPortraits[f.key]`) inside cards, keep the card-open `<button>` and footer action as siblings (never nested), show direct `Full Bio →` / `לסיפור החיים ←` links (no emoji) on figures with a `storySlug`, and show a `Profile →` / `לכרטיס ←` button for figures without one.
  - Show the first **6 figures** initially when unfiltered, with a **"Show all N figures"** toggle to prevent mobile scroll fatigue.
- **Name Continuity Lab**: Interactive generational naming-chain selector (with a brief `.nameChainNote` explaining naming conventions such as skipped generations where relevant).
- **Collapsible Sources Drawer**:
  - Render verified archival & oral-history sources inside a controlled `<details>` accordion (`open={sourcesOpen}`, **closed by default**). Split into **Archival & Primary Records** and **Oral Histories & Community Works** with continuous numbering across stacked single-column cards (`ol.sourcesCardList`).
  - Every online archival record, NLI manuscript/book, BillionGraves record, or testimony must include its verified clickable `url` (`target="_blank" rel="noopener noreferrer"`).

### Act 5 — Living Memory, Epilogue & Story Footer
- **Memorial Sanctuary (`memorial-sanctuary.tsx`)**:
  - Dark candlelight surface with a **compact tribute header** (links to key martyr/memorial biographies and official dossiers—never repeating a memorial chapter's paragraphs).
  - **Documented Ancestral Tombstones Gallery**: Surface real tombstone photos from `PERSON_STORIES_CATALOG` with a click-to-enlarge Lightbox (`StoryModal`).
  - **Yahrzeit Calendar**: Chronological grid of all verified yahrzeits (Hebrew date, name, Gregorian date, plot).
  - **Compact Burial Grounds Strip**: 4-column (2-column on tablet, scrollable snap carousel on phone) concise cemetery summary cards.
- **Cross-Story Union Bridge Epilogue**: Connects the dynasty to its partner chronicle (`onSwitchStory`) and the live interactive Family Tree (`/?person=...&fromStory=<family>`).
- **Story Footer & Suggest Correction**: Render a `.storyFooter` with `↑ Back to top` and `Suggest Correction` buttons (`>= 44px` height on mobile). Also include a `Suggest Correction` button inside the person details `StoryModal` (alongside `Open in Tree` and `Full Biography`), wired to `PersonStorySuggestModal` with a temporary `.stories-toast` confirmation banner.

---

## 3. Visual Design System & Scoped Styling

- **Never add story-specific rules to `app/globals.css`**. Create a dedicated CSS Module per story (or shared monograph base) under `app/stories/<family>/<family>-monograph.module.css` (reusing existing shared classes like `.roster-grid`, `.member-card`, `.story-filter-bar`, `.names-lab`, and `.story-modal-*` where appropriate).
- **Typography**:
  - Display headings (`h1`, `h2`, `h3`), stat numerals, chapter badges, and pull-quotes: `var(--font-display-serif), Georgia, serif` (`Frank Ruhl Libre`, loaded in `app/layout.tsx`).
  - Body prose: `Heebo, system-ui, sans-serif` with `line-height: 1.84` (`1.72` on `<= 640px`) and `.scaleSm` / `.scaleMd` / `.scaleLg` CSS custom property modifiers.
- **Theme Token Contract** (swap these per family while keeping layout & surfaces identical):

| Family | Theme | `--mono-accent` | `--mono-gold` / Secondary | `--mono-paper` / Ground |
| :--- | :--- | :--- | :--- | :--- |
| **Elbaz & Zenou** *(Reference)* | `warm` | `#9A471E` (Atlas Terracotta) | `#B8832E` (Ghardaïa Ochre) | `#FAF6EE` (Warm Sandstone) |
| **Amzallag & Chriqui** | `cobalt` | `#1E4D7B` (Casablanca Cobalt) | `#C28B37` (Moroccan Brass) | `#F5F8FC` (Cool Parchment) |
| **Pudlowski** | `slate` | `#334155` (Archival Slate) | `#B45309` (Amber Candle) | `#F6F7F9` (Archival Linen) |
| **Eissenstat** | `emerald` | `#1F5C48` (Heritage Emerald) | `#B8832E` (Warm Gold) | `#F4F8F6` (Sage Parchment) |

---

## 4. Mobile UX Checklist (`<= 640px`)

Every family story must meet these phone ergonomics standards (verified at `390×844` in both HE/RTL and EN/LTR):
- **Full-Bleed Single-Row Sticky Rail (~54px)**: Flush at `top: 0` (overriding `--mono-sticky-top`, with `border-radius: 0; border-inline: 0; margin-inline: -12px; overflow: visible;`) so scrolled text never peeks above rounded corners. Switch `.railLinks` to a 5-column equal grid (`repeat(5, minmax(0, 1fr))`) with `.railBadge` hidden, alongside the collapsed `44×44px` `א`/`A` text-scale popover toggle on the same single row, and the active Story pill doubling as a live chapter picker (`פרק ב׳ ▾` / `Ch. 2 ▾`).
- **44×44px Minimum Touch Targets**: Ensure sticky section tabs, collapsed scale toggle & popover items, chapter picker rows, search clear (`✕`), hero media controls & transcript `<summary>`, header `🌐 EN` toggle, chapter prev/next & inline bio pills, card footer action buttons, union/footer CTAs, and back/biography breadcrumb pills meet `>= 44px` height/width. Carousel dots use an expanded transparent hit area (`min-width: 24px; min-height: 36px;`) around a `9px` `::before` dot (`22px` pill when active) so all dots fit cleanly on one row.
- **Unobstructed Hero Video & Single-Row Controls**: Live captions sit in `.story-hero-caption-bar` below the video frame (never covering baked-in art); `Play music`, `Pause`, `Restart`, and `CC` stay on a single non-wrapping row.
- **Image-First Chapters & Balanced Fact Cards**: On phones, set `.chapterPlate { order: -1; }` so each chapter opens visually above the prose. Stack `.highlightsRow` to 1 column at `<= 480px` and span odd last cards full-width (`grid-column: 1 / -1`) at `481px–640px`.
- **Clean Hebrew Wrapping**: Reset floated `::first-letter` drop-caps on `<= 640px` (`float: none; font-size: inherit;`) to prevent awkward RTL line gaps or niqqud clipping.
- **Horizontal Snap Carousels & Scroller Affordances**: Multi-card collections (`tombstoneGrid`, `yahrzeitGrid`, `cemeteryStrip`, etc.) switch to `display: flex; overflow-x: auto; scroll-snap-type: x mandatory;` with `flex: 0 0 84%` cards, edge-fade `mask-image` cues, and a visible `1 / N` + dot pagination indicator. Apply edge-fade masks and tap auto-centering to horizontal Name Selector strips (`.nameSelectorsEdge`).
- **Wide Diagrams**: Open `ResponsiveSvgScroll` in readable zoomed/scrollable mode by default with edge-fade cues and an action-labeled `"Fit to screen"` toggle (never `defaultFitOnMobile` shrinking nodes below 44px).
- **Chapter Jump Grid**: Wrap chapter jump pills in a 3-column grid (`repeat(3, minmax(0, 1fr))`) on phones so Chapter 6 is never hidden off-screen.
- **Non-Nested Person Cards & Stacked Sources**: Keep card-open button and biography link as siblings (never nested); render sources as stacked single-column cards ≥15px.
- **Zero Document Overflow**: Confirm `document.documentElement.scrollWidth <= 390` in both Hebrew and English.

---

## 5. File Structure & Verification Checklist

### Recommended Module Layout
```text
app/stories/<family>-story-view.tsx          # Orchestrator (?tab= & #hash deep links, sessionStorage state/scroll, StoryModal & PersonStorySuggestModal)
app/stories/<family>/
  ├── <family>-monograph.module.css          # Scoped CSS Module, theme tokens, --mono-sticky-top & --mono-rail-offset
  ├── <family>-media-map.ts                  # Maps chapters → local images, bio slugs, tombstones
  ├── <family>-media-map.test.ts             # Verifies every image exists on disk & every slug resolves
  ├── monograph-rail.tsx                     # Full-bleed sticky rail, ResizeObserver topbar offset, chapter picker, scrollspy & scale popover
  ├── narrative-chapters.tsx                 # Continuous chapters, stripChapterPrefix, etymologies, bio pills & prev/next footer nav
  ├── narrative-chapters.test.ts             # Verifies chapter prefix stripping & chapter metadata
  ├── interactive-lineage.tsx                # Clickable SVG tree (ResponsiveSvgScroll without defaultFitOnMobile)
  ├── archive-directory.tsx                  # Unified people grid (search highlight/clear), name chains & collapsible sources
  └── memorial-sanctuary.tsx                 # Compact tribute, tombstone lightbox, yahrzeits, cemeteries & mobile snap carousels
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
