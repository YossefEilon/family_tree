---
name: person-story-monograph
description: Use this skill whenever creating, migrating, refactoring, or reviewing a personal biography page under `app/stories/people/` or `lib/person-stories/` (such as `shlomo-salomon-chriqui`, `yosef-elbaz`, `moshe-yashan-elbaz`, `zalman-pudlowski`, or any new life story). Defines the canonical 5-Act Archival Personal Monograph UI, UX, mobile flow, CSS architecture, and rollout standard modeled on the Shlomo (Salomon) Chriqui implementation (`app/stories/people/monograph/`).
---
# Personal Story Monograph Standard (Shlomo Chriqui Reference)

The **Shlomo (Salomon) Chriqui** personal biography (`/stories/people/shlomo-salomon-chriqui`, rendered via `app/stories/people/monograph/*`) is the **golden standard** UI/UX, mobile ergonomics, content-structure, and engineering architecture for all personal biography pages in this repository.

It is the personal-biography counterpart to `family-story-monograph` (which covers multi-generation dynasty chronicles under `app/stories/`). When adding a new life story or migrating an existing one off the legacy 6-tab `PersonStoryClient`, follow this specification rather than adding rules to `app/globals.css` or extending the legacy tab layout.

---

## 1. Core Experience Principles

1. **Continuous Editorial Scrollytelling (No Hard Tab Switching)**:
   - Render the entire biography as one cohesive vertical monograph instead of hiding timeline, archival scans, research findings, open questions, and sources behind 6 separate tabs.
   - Preserve legacy `?tab=<section>` deep-link compatibility via `parseLegacyTabTarget` in `app/stories/people/monograph/helpers.ts`:
     - `story` → `#person-story`
     - `timeline` → `#person-timeline`
     - `findings` → `#person-findings`
     - `documents` → `#person-archive`
     - `open` → `#person-open`
     - `sources` → `#person-sources` (and expands the collapsible Sources drawer first)
   - **Post-Hydration URL Hash Deep-Linking**: Resolve `window.location.hash` (and listen to `hashchange`) via `resolveHashTarget`. When targeting `#person-sources`, open the Sources `<details>` drawer first. When targeting a specific deep-dive ID (e.g. `#spanish-nationality`), expand that `<details>` accordion before scrolling.
2. **Start Cleanly at the Top**:
   - **Never** call `Element.scrollIntoView()` on initial mount unless resolving an explicit `?tab=` or `#hash` deep link.
3. **Bilingual & Symmetrical RTL/LTR**:
   - Support Hebrew (`dir="rtl"`) and English (`dir="ltr"`) using CSS logical properties (`padding-inline`, `margin-inline`, `border-inline-start`, `inset-inline-end`) and `renderBidiText` / `renderRichText`.
   - Preserve graceful fallback (`isFallbackHebrew`) when an English translation does not exist yet (keep content wrapper `dir="rtl" lang="he"` and display `t.profile.lifeStoryFallbackNote`).
   - Synchronize `document.title` on client-side locale/story changes (`<Name> — סיפור חיים · שורשים` / `<Name> — Biography · Roots`).
4. **Shared Data Contract (`PersonStoryData`)**:
   - `PersonMonographView` consumes the existing `PersonStoryData` schema (`lib/person-stories/types.ts`) directly. Never fork or duplicate data files solely to support the monograph layout.
   - Avoid UI terminology referencing "tabs" ("בלשונית" / `"tab"`) inside prose or `narrative.footnote` — use "section" ("במדור" / `"section"`).

---

## 2. Canonical 5-Act Information Architecture

Every personal monograph page follows this sequence (with all rendering driven by `PersonStoryData`):

### Opening — Breadcrumbs + Unified Hero Card + Sticky Monograph Rail
- **Breadcrumb & Quick Action Bar**: Compact pills using `<UiIcon>` (no raw emojis): back to `/stories/people`, link to the related dynasty chronicle (`/stories?story=<id>`), link to the Family Tree (`/?person=<personId>`), and `Suggest Correction / Info` button.
- **Single Unified Parchment Hero Card (`.heroSpread`)**:
  - Header row with optional framed circular portrait (`story.hero.portraitSrc` — cleanly omitted when absent), inline eyebrow with gold dot (`story.hero.badge`), `Frank Ruhl Libre` `h1` (`story.hero.name`), dates (`story.hero.dates`), and role subtitle (`story.hero.role`).
  - **Unobstructed Hero Media**: Centered illustration (`max-width: 720px; margin-inline: auto; aspect-ratio: 16/9`) with **no dark scrim** overlaid on the art, clickable to open the `StoryModal` Lightbox, and its caption tucked cleanly below the frame.
  - **Bottom 4-Column Interactive Stat Ledger**: Hairline-divided 4-column bar (2×2 on `<= 960px`). Each cell is a `<button>` routed via `getHeroStatTarget(index, hasArchive)` (`#person-timeline`, `#person-family`, `#person-story`, `#person-archive` or `#person-findings`).
- **Sticky Monograph Rail (`person-monograph-rail.tsx`)**:
  - Top `3px` continuous reading-progress bar.
  - **Up to 5 section pills** (`הסיפור`/`Story`, `ציר זמן`/`Timeline`, `ארכיון`/`Archive` *(omitted if no `archivalDocuments`)*, `ממצאים`/`Evidence`, `מקורות`/`Sources`) with numeric count badges on desktop (hidden on `<= 640px`), deterministic scrollspy, and a `700ms` programmatic-scroll lock on click. Clicking `Sources` expands `#person-sources` before scrolling.
  - **Flush Topbar-Aware Sticky Offset**: Sync `--mono-sticky-top` (`topbarHeight` when sticky — **no peek-through gap** — or `0` otherwise) and `--mono-rail-offset` (`stickyTop + railHeight + 12`) via `ResizeObserver` + `resize`. Apply `scroll-margin-top: var(--mono-rail-offset)` to every anchor target.
  - **Responsive Reading-Scale Control**: Inline segmented `א-` / `א` / `א+` (`A-` / `A` / `A+`) on desktop (`> 640px`), collapsing into a single `44×44px` popover button on phones (`<= 640px`). Persists to `localStorage` under `family_stories_reading_scale`.

### Act I — Facts & Narrative (`#person-story`, `person-narrative-band.tsx`)
- **Key Facts Grid**: `story.facts` in a 3-column archival grid (2-column tablet, 1-column mobile) with gold inline-start accent rules.
- **Continuous Narrative Card**: Readable prose (`max-width: 70ch`, `line-height: 1.84`, scalable via `--mono-prose-size`), preserving:
  - `unverifiedPrefix` / `unverifiedTooltip` / `unverifiedSegment` / `afterUnverified` badges.
  - Expressive serif pull-quotes (`Frank Ruhl Libre`) with attribution.
  - Clickable inline photos opening the Lightbox.
  - Optional `narrative.footnote` banner at the bottom.

### Act II — Timeline & Family Circle (`#person-timeline` & `#person-family`, `person-timeline-family-band.tsx`)
- **Verified Chronological Timeline**: Vertical accent rule with `dir="ltr"` serif year markers and event cards.
- **Family Circle Grid**: 2-column responsive grid (1-column on `<= 720px`) with direct Family Tree links (`/?person=<personId>`) when `member.personId` is present, dates, notes, and optional clickable `family.photo`.

### Act III — Archival Documents Gallery (`#person-archive`, `person-archive-band.tsx`)
- Rendered only when `story.archivalDocuments?.items.length > 0`.
- Category filter chips (`all`, `official_record`, `press`, `tombstone`, `historical_photo`) with live counts; empty categories are hidden.
- 2-column desktop grid of document cards with **non-nested interactive controls** (thumbnail zoom button and `Inspect Scan & Transcript` button are siblings), certainty badge, archive reference, and external `Source ↗` link.
- Clicking any card opens `StoryModal` Lightbox showing the scan, caption, original transcript (**keep `dir="ltr" lang="fr"` on the transcript `<p>` only, never on the wrapper**, so the Hebrew label `"תעתיק מקורי:"` retains RTL colon placement), translation/notes, and external archive link.

### Act IV — Research Findings & Deep Dives (`#person-findings`, `person-findings-band.tsx`)
- **Certainty Grade Legend**: Semantic chips for `ok`, `prob`, `lead`, and `nf`.
- **Findings Table**: Structured 4-column table on desktop (`Topic`, `Detail`, `Certainty`, `Source`), automatically transforming into stacked cards on `<= 720px` (no horizontal table scrolling).
- **Deep Dives (`story.deepDives`)**: Controlled `<details>` accordions with `id={dive.id}`. **The first deep dive is open by default** and the rest are collapsed; targeting `#<dive.id>` via URL hash automatically expands the matching drawer.

### Act V — Open Questions, Sources & Dynasty Bridge (`#person-open`, `#person-sources`, `person-closing-band.tsx`)
- **Open Questions & Next Steps**: Clean 2-column grid (1-column on `<= 960px`).
- **Collapsible Sources Drawer (`#person-sources`)**: Controlled `<details open={sourcesOpen}>`, **closed by default**, containing a single-column numbered card list (`ol.sourcesCardList`) with external links and `extraLinks`.
- **Dynasty Bridge Epilogue (`.unionEpilogue`)**: Shown when `story.relatedFamilyStoryId` is set; links to `/stories?story=<id>` and `/?person=<personId>`.
- **Footer**: `story.footerNote`, `↑ Back to top`, and `Suggest Correction / Info` buttons wired to `PersonStorySuggestModal` with `.stories-toast` confirmation.

---

## 3. Visual Design System & Scoped Styling

- **Never add person-monograph rules to `app/globals.css`**. All styles live in `app/stories/people/monograph/person-monograph.module.css`.
- **Theme Token Contract** (automatically applied from `story.theme`):

| Theme (`PersonStoryTheme`) | Class | `--mono-accent` | `--mono-gold` | `--mono-paper` |
| :--- | :--- | :--- | :--- | :--- |
| `warm` (Elbaz & Zenou) | `.themeWarm` | `#9a471e` | `#b8832e` | `#faf6ee` |
| `cobalt` (Amzallag & Chriqui) | `.themeCobalt` | `#1e4d7b` | `#c28b37` | `#f5f8fc` |
| `slate` (Pudlowski) | `.themeSlate` | `#334155` | `#b45309` | `#f6f7f9` |
| `emerald` (Eissenstat) | `.themeEmerald` | `#1f5c48` | `#b8832e` | `#f4f8f6` |

---

## 4. Mobile UX Checklist (`<= 640px`)

Verify at `390×844` in both HE/RTL and EN/LTR:
- **Full-Bleed Single-Row Sticky Rail**: Flush at `top: 0` (`border-radius: 0; border-inline: 0; margin-inline: -12px;`), equal-width grid columns for section pills (`.railBadge` hidden), plus the `44×44px` collapsed text-scale popover button on the same row.
- **44×44px Minimum Touch Targets**: All breadcrumb pills, rail pills, scale toggle & popover items, archive filter buttons, document action buttons, and footer CTAs meet `>= 44px` height/width.
- **Clean Hebrew Wrapping**: Reset floated `::first-letter` drop-cap on `<= 640px`.
- **Archival Snap Carousel**: `.docsGrid` switches to `display: flex; overflow-x: auto; scroll-snap-type: x mandatory;` with `flex: 0 0 86%` cards, edge-fade mask cues, and `1 / N` + dot pagination (`.carouselMeta`).
- **Stacked Findings Cards**: At `<= 720px`, the findings table renders as stacked cards with zero horizontal scrolling.
- **Zero Document Overflow**: Confirm `document.documentElement.scrollWidth <= 390` in both Hebrew and English.

---

## 5. Module Layout & Migration / Verification Checklist

### Module Layout
```text
app/stories/people/[slug]/page.tsx                    # Routes usesPersonMonograph(slug) -> PersonMonographView
app/stories/people/monograph/
  ├── helpers.ts                                      # MONOGRAPH_PERSON_STORY_SLUGS, legacy ?tab= & #hash resolvers, stat targets
  ├── helpers.test.ts                                 # Vitest unit tests for rollout gate & deep-link resolvers
  ├── person-monograph.module.css                     # Scoped CSS Module (4 themes, RTL/LTR logical props, mobile rules)
  ├── person-monograph-view.tsx                       # Orchestrator (Hero, deep links, scale, StoryModal, SuggestModal)
  ├── person-monograph-rail.tsx                       # Sticky rail (ResizeObserver offset, scrollspy, progress, scale popover)
  ├── person-narrative-band.tsx                       # Act I: Facts grid + continuous narrative prose
  ├── person-timeline-family-band.tsx                 # Act II: Verified timeline + family circle grid
  ├── person-archive-band.tsx                         # Act III: Filterable archival gallery + mobile snap carousel
  ├── person-findings-band.tsx                        # Act IV: Certainty table + controlled deep-dive accordions
  └── person-closing-band.tsx                         # Act V: Open questions, collapsible sources, dynasty bridge, footer
```

### Migrating an Existing Story (or Adding a New One)
1. Author/update `lib/person-stories/<slug>.ts` (and `-en.ts` when translated) following `integrate-genealogy-research` and `AGENTS.md` Research Vault workflow.
2. Check `narrative.footnote` and prose for any reference to "tab" / "בלשונית" and replace with "section" / "במדור".
3. Verify `story.theme` (`warm` / `cobalt` / `slate` / `emerald`) and `story.relatedFamilyStoryId` are set correctly.
4. Add `<slug>` to `MONOGRAPH_PERSON_STORY_SLUGS` in `app/stories/people/monograph/helpers.ts` (once all stories are migrated, remove the legacy gate and retire `PersonStoryClient`).
5. Update `app/stories/people/monograph/helpers.test.ts` if needed.
6. Run all checks before finishing:
   ```bash
   npm run typecheck
   npm test
   npm run validate:research
   npm run build
   ```
