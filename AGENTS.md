# Agent Guide — Dynamic Family Graph

This repository is a Next.js App Router application. It is a Hebrew, RTL family-tree product with a deterministic SVG graph layout. The production application is deployed on Vercel at https://family-tree-kappa-wine.vercel.app/.

## Architecture

- `app/` — Next.js routes, page UI, global styles, and API handlers
- `lib/domain.ts` — Zod schemas, typed graph model, demo data, graph traversal
- `lib/layout.ts` — deterministic family-unit layout and SVG edge paths
- `lib/research/` — genealogy research analytics, linter, gaps radar, and `vault-schema.ts` / `vault-loader.ts`
- `research/` — Git-tracked Research Vault (working assumptions, archival sources, private scans, dossiers, and research changelog; admin-only in `/research`)
- `lib/auth.ts` / `lib/prisma.ts` — authentication and database access
- `prisma/schema.prisma` — PostgreSQL schema
- `scripts/import-google-sheets.ts` — validated migration utility for the existing Apps Script JSON
- `scripts/validate-research.ts` — Zod & referential integrity validator for `research/`
- `types/` — framework type augmentations
- `lib/*.test.ts` — Vitest domain and layout tests

## Research Vault (`research/`) — Mandatory Agent Workflow

This repository maintains a private, Git-tracked genealogy Research Vault under `research/` (surfaced only to authenticated admins in `/research` via `/api/research/vault` and `/api/research/files/[...path]`).

**Whenever you perform genealogy research, edit `lib/person-stories/`, update family tree facts/dates/relationships, add archival scans or citations, or open/resolve a hypothesis, you MUST:**

0. **Proactively use the workspace skill**: Automatically load and follow `.agents/skills/integrate-genealogy-research/SKILL.md` (without waiting for the user to ask) whenever integrating a research report/Google Doc, adding a new life story, or updating biographies and Google Sheet records.
1. **Read existing research first**: Check `research/assumptions.json`, `research/sources.json`, and relevant files in `research/dossiers/` before drawing conclusions or editing stories.
2. **Track assumptions**: Add new working hypotheses or update existing ones (`status`, `confidence`, `evidenceFor`, `evidenceAgainst`, `nextSteps`, `updatedAt`, `resolutionNote`) in `research/assumptions.json`.
   - **Family Testimony Verification Policy**: Direct first-hand family testimonies and oral histories (e.g., recorded or written testimonies by children, grandchildren, or established family charts) carry **equal verification weight to official/archival sources** (`confidence: "ok"`). Complementary archival searches may be noted for enrichment without downgrading verified family testimony.
3. **Register sources & private scans**: Add new citations or archival files to `research/sources.json`. Store private scanned documents/media ONLY under `research/files/` (NEVER in `public/`), and reference them via relative `filePath`.
4. **Update dossiers**: Add or update branch/person research notes in `research/dossiers/*.md` (using `research/dossiers/_template.md` for new dossiers).
5. **Log research changes**: Append a dated entry to `research/changelog.json` recording what changed, why, which `personIds` / `storySlugs` / `assumptionIds` / `sourceIds` were affected, and which files were modified.
6. **Validate before finishing**: Run `npm run validate:research` (and `npm test`) to guarantee Zod schema compliance and zero broken cross-references or missing file paths.

## Deployment

- Production runs on Vercel.
- The production graph currently loads through `GOOGLE_SHEETS_API_URL`, which must be configured in Vercel under **Settings → Environment Variables** for the Production environment.
- `.env.local` is for local development only and is not uploaded automatically to Vercel.
- After changing Vercel environment variables, redeploy the application.
- `DATABASE_URL` is only needed for database-backed persistence and must point to a hosted PostgreSQL database reachable from Vercel; `localhost` will not work in production.
- Never expose `DATABASE_URL`, `AUTH_SECRET`, `ADMIN_PASSWORD`, or `MANAGE_PASSWORD` in client code, commits, logs, or documentation.

## Conventions

1. Use strict TypeScript and React components; do not reintroduce the deleted zero-build HTML/JavaScript architecture.
2. Keep user-facing copy in Hebrew and preserve `lang="he" dir="rtl"`.
3. Validate all external input with Zod before persistence or graph operations.
4. Keep graph layout deterministic; do not replace it with force-directed physics.
5. Keep secrets in environment variables. Never expose database credentials or admin passwords in client code.
6. After graph mutations, update the typed graph state and persist through the server API.
7. **Google Sheets `ChangeRequests`-Only Policy**: Never write directly to the production `Nodes` or `Links` tabs in Google Sheets (never `POST` `save_graph` or overwrite `Nodes`/`Links` directly from scripts or agent workflows). All tree updates from research or agent workflows MUST be submitted as `"pending"` requests to the **`ChangeRequests`** tab (`type: "submit_change_request"`, formatted via `serializeChangeRequestForSheet` in `lib/google-sheet.ts` and validated against `changeRequestSchema` in `lib/changes.ts`) so an admin reviews and approves them in the Change Requests UI.
8. **Tombstone Photos vs. Profile Portraits Policy**: NEVER put a tombstone/grave photo in `Person.profileImageUrl` (nor in `ChangeRequests` `patch.profileImageUrl`). `profileImageUrl` is strictly for human portraits (`/images/portraits/...`). Tombstone photos must be stored in `public/assets/tombstones/` (or `public/assets/person-stories/<slug>/`) and registered in `STANDALONE_TOMBSTONE_PHOTOS` in `lib/person-stories/index.ts` (or `catalog.tombstonePhoto` for people with a full story) so that `getPersonTombstonePhoto(person.id)` renders them next to `burialPlace` on the person card.

## Commands

```bash
npm run dev
npm run validate:research
npm run typecheck
npm test
npm run build
```

Copy `.env.example` to `.env.local`, configure `GOOGLE_SHEETS_API_URL` for the graph, and configure `DATABASE_URL` plus Auth.js values only when using persistence and authentication. Run `npx prisma generate` before using Prisma persistence.
