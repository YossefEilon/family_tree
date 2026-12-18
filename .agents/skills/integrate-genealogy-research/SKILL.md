---
name: integrate-genealogy-research
description: >-
  Proactively use this skill (without waiting to be asked) whenever the user
  shares genealogy research (a Google Doc, PDF, notes, or archival findings)
  or asks to add a new person life story ("סיפור חיים חדש"), update family
  biographies/details from research, reconcile conflicting family-tree dates or
  kinship claims, or sync research into the Research Vault (`research/`) and
  live Google Sheet family tree.
---

# Integrate Genealogy Research & Life Stories

End-to-end runbook for turning genealogy research (Google Docs, archival reports, or family testimonies) into a validated Hebrew/English life story, updated dynasty/related stories, Git-tracked Research Vault entries, and live Google Sheet updates in this repository.

## Core Verification Principle (Always Apply)

- **Family Testimony = Official Source (`ok`)**: Direct first-hand family testimonies and oral histories (recorded or written accounts by children, grandchildren, great-grandchildren, or established family charts) carry **equal verification weight to official/archival documents** (`grade: "ok"` / `confidence: "ok"`).
- **Never downgrade verified family testimony** to `lead` or "unverified" merely because an online archival scan has not been located yet. Document missing archival records separately as complementary research steps (`openQuestions` / follow-up assumptions), not as doubt over verified family testimony.
- **Disambiguation**: Explicitly separate contemporary namesakes (e.g., same name in another city or generation) in a dedicated `deepDives` section and in `lifeStory` notes where confusion is likely.

## Step-by-Step Procedure

### 1. Intake & Context Inspection
1. **Read the research source**:
   - If given a Google Doc URL, use the `gdocs` skill (`gdocs readonly read <DOC_ID>`, `list-tabs`, `list-images`) and always include a clickable Google Docs URL in summaries.
2. **Read existing project context before editing**:
   - Check `research/assumptions.json`, `research/sources.json`, and relevant dossiers in `research/dossiers/`.
   - Search `lib/person-stories/`, `lib/stories-data.ts`, and `lib/stories-data-en.ts` for existing mentions of the person or branch.
   - Inspect live Google Sheet records (`nodes` and `links`) via `GOOGLE_SHEETS_API_URL` from `.env.local` using a read-only Node snippet (never print the URL or any credentials).
3. **Verify calendar dates programmatically**:
   - Verify Hebrew-to-Gregorian conversions (e.g., with Node `Intl.DateTimeFormat('en-u-ca-hebrew', ...)`) rather than estimating.

### 2. Create New Person Life Story (when adding a new biography)
1. **Hero illustration**:
   - Invoke the `image-generator` subagent for a 16:9 warm archival/heritage landscape illustration (no text, no watermarks, no modern vehicles/buildings, no close-up faces).
   - Copy the generated image to `public/assets/person-stories/<slug>/<hero-name>.jpg`.
2. **Author Hebrew & English story files**:
   - Create `lib/person-stories/<slug>.ts` and `lib/person-stories/<slug>-en.ts`, validated by `personStoryDataSchema`.
   - Maintain **exact structural parity** between Hebrew and English (identical lengths for `hero.stats`, `facts`, `narrative.blocks`, `timeline.events`, `family.members`, `findings.legend`, `findings.rows`, `deepDives`, `openQuestions.items`, `openQuestions.nextSteps`, `sources.items`).
   - Link every documented relative in `family.members` to their live `personId`.
   - Ensure the `findings.legend` entry for `ok` explicitly includes direct family testimony alongside official/archival sources.
3. **Register & test**:
   - Register the new story in `lib/person-stories/index.ts` (`PERSON_STORIES_REGISTRY`).
   - Add a lookup/parity test case and update the minimum story count in `lib/person-stories/person-stories.test.ts`.

### 3. Update Existing Stories & Dynasty Narrative
- Update related person stories (`lib/person-stories/*.ts` and `*-en.ts`) and dynasty narratives (`lib/stories-data.ts`, `lib/stories-data-en.ts`) to:
  - Incorporate newly verified archival anchors, exact dates, and resolved genealogical confusions.
  - Upgrade any findings previously marked `lead` that are now confirmed under the family-testimony policy or new evidence.
  - Keep titles/roles consistent across all stories (e.g., civil community president vs. ordained rabbi).

### 4. Update the Research Vault (`research/`)
1. **Deep-research dossier**: Create `research/dossiers/<slug>-deep-research.md` with valid YAML frontmatter (`title`, `status`, `personIds`, `storySlugs`, `tags`, `updatedAt`, `summary`) and link it from the branch dossier (e.g., `research/dossiers/elbaz-aflou-ghardaia.md`).
2. **Sources**: Register all new sources (including the source Google Doc, archival records, books, calendars, and oral histories) in `research/sources.json`. Store private scans ONLY under `research/files/`, never in `public/`.
3. **Assumptions**: Resolve confirmed assumptions in `research/assumptions.json` (`status: "confirmed"`, `confidence: "ok"`, `resolutionNote`) and open focused assumptions only for genuine remaining archival unknowns or new leads.
4. **Changelog**: Append a dated entry (`YYYY-MM-DD`) to `research/changelog.json` listing affected `personIds`, `storySlugs`, `assumptionIds`, `sourceIds`, and `affectedFiles`.

### 5. Submit Tree Updates via `ChangeRequests` Only (Never Mutate `Nodes`/`Links` Directly)
When tree biographical details, dates, burial places, or relationships should be updated:
1. **Never overwrite `Nodes` or `Links` directly** (do not `POST` `save_graph` or `{ nodes, links }`). All changes must go through the **`ChangeRequests`** tab for admin review.
2. Fetch the live bundle (`{ nodes, links, changeRequests }`) from `GOOGLE_SHEETS_API_URL` (read-only) to verify exact `targetId`s and avoid duplicate pending requests, and save a timestamped snapshot JSON to the conversation scratch folder.
3. Build a `ChangeRequest` (`status: "pending"`, `action: "update_person"` / `"create_person"` / `"add_relationship"`, `payload.patch` containing only the new/updated fields) validated against `changeRequestSchema` (`lib/changes.ts`) and serialized with `serializeChangeRequestForSheet` (`lib/google-sheet.ts`).
   - **Tombstone Photos Rule**: NEVER set `patch.profileImageUrl` to a tombstone photo (`profileImageUrl` is strictly for human portraits). Instead, save tombstone images under `public/assets/tombstones/` and register them in `STANDALONE_TOMBSTONE_PHOTOS` in `lib/person-stories/index.ts` (or `catalog.tombstonePhoto`) so they render next to `burialPlace` via `getPersonTombstonePhoto(person.id)`.
4. `POST` `{ type: "submit_change_request", request }` to `GOOGLE_SHEETS_API_URL` for each change and confirm HTTP `200` with `{"ok":true}`.

### 6. BiDi, Mobile & UI Guardrails (Preventing Regressions in New Stories)
Whenever adding or updating a person story, family story view, or research/story UI:
1. **BiDi & Mixed-Script Isolation**:
   - Always render Hebrew story text, titles, dates, `hero.stats` (`value` & `label`), `hero.badge`, and GeoAtlas station labels through the shared helpers in `app/stories/components/render-links.tsx` (`renderBidiText`, `renderRichText`, `renderWithLinks`) — never create duplicate local BiDi regexes.
   - Always keep spaces around numbers and Hebrew prefixes/units (e.g. `ו־90 חיים`, `11 תת־ענפים`, `כ־100 ק״מ`).
   - Inside `<svg>` `<text>` elements, `<bdi>` is invalid; isolate embedded year ranges in Hebrew strings with Unicode LRI/PDI (`\u20661848–1935\u2069`) and keep `direction="ltr"` on `<svg>` whenever `<text>` uses `textAnchor="end"` inside right-aligned boxes.
2. **Responsive Diagrams, Atlases & Mobile (~390px) Layout**:
   - Wrap every wide SVG diagram/timeline in `<ResponsiveSvgScroll>` (`app/stories/components/responsive-svg-scroll.tsx`); pass `defaultFitOnMobile` for Gantt/bar charts whose labels sit on the right.
   - Use `<StoriesAtlasMap>` + `<GeoAtlas>` for geographic stations (provides zoom/pan, edge-clamped pin labels, and station-rail sync).
   - Ensure grid/flex parents of wide elements have `min-width: 0; max-width: 100%;` so neither Hebrew (`dir="rtl"`) nor English (`dir="ltr"`) clips hero/stat cards on 390px screens.
   - Use `overflow-wrap: break-word; word-break: normal;` on headings and badges (never `overflow-wrap: anywhere`, which breaks English place names like `Demnate` mid-word).
   - Keep `hero.stats` to 4 concise items (renders as a 2×2 grid on mobile), use `StoryTabBar` with consistent `"מבט-על"` / `"Overview"` first-tab short labels, derive source/figure counts dynamically (`story.sources.length`), and apply `story-hero-compact` on secondary tabs.
   - Never apply dark-band light text styles (like `.eissenstat-yahrzeit-block h3`) globally outside `.eissenstat-memorial-band`, and ensure `40px+` touch targets on interactive controls.

### 7. Mandatory Verification Before Finishing
Run all four checks and confirm zero errors:
```bash
npm run validate:research
npm run typecheck
npm test
npm run build
```
Confirm in the build output that `/stories/people/<slug>` is statically generated (SSG).
