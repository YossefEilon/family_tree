#!/usr/bin/env node
/**
 * Read-only, zero-dependency extractor for the genealogy-research-brief skill.
 * Runs with Node 18+ built-ins (no npm install / node_modules required).
 *
 * Usage:
 *   node .agents/skills/genealogy-research-brief/scripts/extract-person-dossier.mjs "רחל אמזלג"
 *   node .agents/skills/genealogy-research-brief/scripts/extract-person-dossier.mjs --id <personId>
 *   node .agents/skills/genealogy-research-brief/scripts/extract-person-dossier.mjs "יוסף אלבז" --offline
 *   node .agents/skills/genealogy-research-brief/scripts/extract-person-dossier.mjs "יוסף אלבז" --json
 */
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const ROOT_DIR = process.cwd();

function parseArgs(argv) {
  let id;
  let offline = false;
  let json = false;
  const positional = [];

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--offline") {
      offline = true;
    } else if (arg === "--json") {
      json = true;
    } else if (arg === "--id" && argv[i + 1]) {
      id = argv[i + 1].trim();
      i += 1;
    } else if (arg.startsWith("--id=")) {
      id = arg.slice("--id=".length).trim();
    } else if (!arg.startsWith("-")) {
      positional.push(arg);
    }
  }

  return { id, query: positional.join(" ").trim(), offline, json };
}

function normalizeText(value) {
  return String(value ?? "")
    .normalize("NFKC")
    .replace(/[\u0591-\u05C7]/g, "")
    .replace(/[״׳"'`’‘\-–—_.,()/]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

function stripWrappingQuotes(value) {
  const trimmed = String(value ?? "").trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

function yearFrom(value) {
  const match = String(value ?? "").match(/\b(\d{4})\b/);
  return match ? Number(match[1]) : undefined;
}

function birthDateFrom(value) {
  const text = String(value ?? "").trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) return text;
  const match = text.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  return match ? `${match[3]}-${match[2]}-${match[1]}` : undefined;
}

function isAliveFrom(value, hasDeath) {
  if (typeof value === "boolean") return value;
  if (typeof value === "string") {
    const norm = value.trim().toLowerCase();
    if (norm === "false" || norm === "0" || norm === "no") return false;
    if (norm === "true" || norm === "1" || norm === "yes") return true;
    if (norm === "") return !hasDeath;
  }
  if (value === undefined || value === null) return !hasDeath;
  return Boolean(value);
}

function normalizeGender(value) {
  const norm = String(value ?? "").trim().toLowerCase();
  if (norm === "female" || norm === "f" || norm === "נקבה") return "female";
  if (norm === "male" || norm === "m" || norm === "זכר") return "male";
  return "neutral";
}

function parseJsonColumn(value) {
  if (value === undefined || value === null || value === "") return undefined;
  if (typeof value === "object") return value;
  try {
    return JSON.parse(String(value));
  } catch {
    return undefined;
  }
}

function toPerson(raw) {
  const birthDate = birthDateFrom(raw.birthDate ?? raw.birth);
  const deathYear = yearFrom(raw.deathYear ?? raw.death);
  const sig = parseJsonColumn(raw.significantDates);
  return {
    id: String(raw.id ?? "").trim(),
    familyId: String(raw.familyId ?? "default").trim() || "default",
    name: String(raw.name ?? "").trim(),
    nameEn: String(raw.nameEn ?? "").trim() || undefined,
    previousLastName: String(raw.previousLastName ?? "").trim() || undefined,
    previousLastNameEn: String(raw.previousLastNameEn ?? "").trim() || undefined,
    role: String(raw.role ?? "").trim() || undefined,
    roleEn: String(raw.roleEn ?? "").trim() || undefined,
    birthDate,
    birthYear: yearFrom(raw.birthYear ?? birthDate ?? raw.birth),
    hebrewBirthDate: String(raw.hebrewBirthDate ?? "").trim() || undefined,
    deathYear,
    hebrewDeathDate: String(raw.hebrewDeathDate ?? "").trim() || undefined,
    significantDates: Array.isArray(sig) ? sig : [],
    isAlive: isAliveFrom(raw.isAlive, Boolean(raw.death || deathYear !== undefined)),
    gender: normalizeGender(raw.gender),
    birthCountry: String(raw.birthCountry ?? "").trim() || undefined,
    birthCountryEn: String(raw.birthCountryEn ?? "").trim() || undefined,
    burialPlace: String(raw.burialPlace ?? "").trim() || undefined,
    burialPlaceEn: String(raw.burialPlaceEn ?? "").trim() || undefined,
    lifeStory: String(raw.lifeStory ?? "").trim() || undefined,
    lifeStoryEn: String(raw.lifeStoryEn ?? "").trim() || undefined,
  };
}

function parseGraph(data) {
  const people = [];
  const seenIds = new Set();
  for (const raw of data.nodes ?? []) {
    if (!raw || typeof raw !== "object") continue;
    const p = toPerson(raw);
    if (!p.id || !p.name || seenIds.has(p.id)) continue;
    seenIds.add(p.id);
    people.push(p);
  }

  const relationships = [];
  const seenLinks = new Set();
  for (const link of data.links ?? []) {
    if (!link || typeof link !== "object") continue;
    const sourceRaw = link.sourceId ?? link.source;
    const targetRaw = link.targetId ?? link.target;
    const sourceId = String(typeof sourceRaw === "object" && sourceRaw ? sourceRaw.id : sourceRaw ?? "").trim();
    const targetId = String(typeof targetRaw === "object" && targetRaw ? targetRaw.id : targetRaw ?? "").trim();
    if (!seenIds.has(sourceId) || !seenIds.has(targetId)) continue;
    const type = link.type === "spouse" ? "spouse" : "parent";
    const hebrewMarriageDate = String(link.hebrewMarriageDate ?? "").trim() || undefined;
    const key = `${sourceId}|${targetId}|${type}|${hebrewMarriageDate ?? ""}`;
    if (seenLinks.has(key)) continue;
    seenLinks.add(key);
    relationships.push({ sourceId, targetId, type, hebrewMarriageDate });
  }

  return { people, relationships };
}

function parseChangeRequests(rawList) {
  if (!Array.isArray(rawList)) return [];
  const out = [];
  const seen = new Set();
  for (const row of rawList) {
    if (!row || typeof row !== "object") continue;
    const id = String(row.id ?? "").trim();
    if (!id || seen.has(id)) continue;
    seen.add(id);
    out.push({
      id,
      status: String(row.status ?? "").trim(),
      action: String(row.action ?? "").trim(),
      targetId: String(row.targetId ?? "").trim() || undefined,
      note: String(row.note ?? "").trim() || undefined,
      payload: parseJsonColumn(row.payload ?? row.payloadJson) ?? {},
      createdAt: String(row.createdAt ?? "").trim(),
    });
  }
  return out;
}

async function resolveSheetApiUrl() {
  const fromEnv = process.env.GOOGLE_SHEETS_API_URL?.trim();
  if (fromEnv) return fromEnv;

  try {
    const envRaw = await readFile(path.join(ROOT_DIR, ".env.local"), "utf8");
    for (const line of envRaw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      if (trimmed.startsWith("GOOGLE_SHEETS_API_URL=")) {
        const value = trimmed.slice("GOOGLE_SHEETS_API_URL=".length).trim();
        return stripWrappingQuotes(value) || undefined;
      }
    }
  } catch {
    // .env.local not present
  }
  return undefined;
}

async function fetchLiveBundleReadOnly() {
  const url = await resolveSheetApiUrl();
  if (!url) {
    return {
      graph: null,
      changeRequests: [],
      warning: "GOOGLE_SHEETS_API_URL is not configured; using local Research Vault and stories only.",
    };
  }

  try {
    const response = await fetch(url, {
      method: "GET",
      headers: { Accept: "application/json" },
    });
    if (!response.ok) {
      return {
        graph: null,
        changeRequests: [],
        warning: `Google Sheets read failed with HTTP ${response.status}; using local vault only.`,
      };
    }
    const raw = await response.json();
    return {
      graph: parseGraph(raw),
      changeRequests: parseChangeRequests(raw.changeRequests),
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return {
      graph: null,
      changeRequests: [],
      warning: `Could not reach Google Sheets (${message}); using local vault only.`,
    };
  }
}

function parseDossierMarkdown(slug, raw) {
  const normalized = raw.replace(/\r\n/g, "\n");
  const match = normalized.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!match) {
    return { slug, title: slug, status: "active", personIds: [], storySlugs: [], tags: [], updatedAt: "", content: normalized };
  }
  const [, frontmatterBlock, body] = match;
  const meta = {};
  let currentListKey = null;

  for (const rawLine of frontmatterBlock.split("\n")) {
    const line = rawLine.trimEnd();
    if (!line.trim() || line.trim().startsWith("#")) continue;
    const listMatch = line.match(/^\s*-\s+(.+)$/);
    if (listMatch && currentListKey) {
      meta[currentListKey] = meta[currentListKey] ?? [];
      meta[currentListKey].push(stripWrappingQuotes(listMatch[1]));
      continue;
    }
    currentListKey = null;
    const kvMatch = line.match(/^([A-Za-z0-9_]+):\s*(.*)$/);
    if (!kvMatch) continue;
    const [, key, rawVal] = kvMatch;
    const trimmedVal = rawVal.trim();
    if (trimmedVal === "") {
      meta[key] = [];
      currentListKey = key;
    } else if (trimmedVal.startsWith("[") && trimmedVal.endsWith("]")) {
      const inner = trimmedVal.slice(1, -1).trim();
      meta[key] = inner ? inner.split(",").map(stripWrappingQuotes).filter(Boolean) : [];
    } else {
      meta[key] = stripWrappingQuotes(trimmedVal);
    }
  }

  return {
    slug,
    title: typeof meta.title === "string" ? meta.title : slug,
    status: typeof meta.status === "string" ? meta.status : "active",
    personIds: Array.isArray(meta.personIds) ? meta.personIds : [],
    storySlugs: Array.isArray(meta.storySlugs) ? meta.storySlugs : [],
    tags: Array.isArray(meta.tags) ? meta.tags : [],
    updatedAt: typeof meta.updatedAt === "string" ? meta.updatedAt : "",
    summary: typeof meta.summary === "string" ? meta.summary : undefined,
    content: body.trim(),
  };
}

async function loadVault() {
  const researchDir = path.join(ROOT_DIR, "research");
  const readJson = async (name) => {
    try {
      return JSON.parse(await readFile(path.join(researchDir, name), "utf8"));
    } catch {
      return [];
    }
  };
  const [assumptions, sources, changelog] = await Promise.all([
    readJson("assumptions.json"),
    readJson("sources.json"),
    readJson("changelog.json"),
  ]);

  const dossiersDir = path.join(researchDir, "dossiers");
  const dossiers = [];
  try {
    const entries = await readdir(dossiersDir);
    for (const file of entries.sort()) {
      if (!file.endsWith(".md") || file.startsWith("_")) continue;
      const raw = await readFile(path.join(dossiersDir, file), "utf8");
      dossiers.push(parseDossierMarkdown(file.slice(0, -3), raw));
    }
  } catch {
    // ignore missing dossiers dir
  }

  return { assumptions, sources, changelog, dossiers };
}

function buildRelIndex(graph) {
  const byId = new Map();
  const parentsOf = new Map();
  const childrenOf = new Map();
  const spousesOf = new Map();

  for (const person of graph.people) byId.set(person.id, person);

  const pushUnique = (map, key, value) => {
    const list = map.get(key) ?? [];
    if (!list.includes(value)) list.push(value);
    map.set(key, list);
  };

  for (const rel of graph.relationships) {
    if (rel.type === "parent") {
      pushUnique(childrenOf, rel.sourceId, rel.targetId);
      pushUnique(parentsOf, rel.targetId, rel.sourceId);
    } else if (rel.type === "spouse") {
      const addSpouse = (a, b) => {
        const list = spousesOf.get(a) ?? [];
        if (!list.some((item) => item.id === b)) {
          list.push({ id: b, hebrewMarriageDate: rel.hebrewMarriageDate });
          spousesOf.set(a, list);
        }
      };
      addSpouse(rel.sourceId, rel.targetId);
      addSpouse(rel.targetId, rel.sourceId);
    }
  }

  return { byId, parentsOf, childrenOf, spousesOf };
}

function resolveIds(ids, byId) {
  const result = [];
  const seen = new Set();
  for (const id of ids) {
    if (seen.has(id)) continue;
    const person = byId.get(id);
    if (person) {
      seen.add(id);
      result.push(person);
    }
  }
  return result.sort((a, b) => (a.birthYear ?? 9999) - (b.birthYear ?? 9999));
}

function getSiblings(id, idx) {
  const siblingIds = new Set();
  for (const pid of idx.parentsOf.get(id) ?? []) {
    for (const cid of idx.childrenOf.get(pid) ?? []) {
      if (cid !== id) siblingIds.add(cid);
    }
  }
  return resolveIds(siblingIds, idx.byId);
}

function extractCircles(targetId, idx) {
  const parents = resolveIds(idx.parentsOf.get(targetId) ?? [], idx.byId);
  const spouses = (idx.spousesOf.get(targetId) ?? [])
    .map((s) => {
      const person = idx.byId.get(s.id);
      return person ? { person, hebrewMarriageDate: s.hebrewMarriageDate } : null;
    })
    .filter(Boolean);
  const siblings = getSiblings(targetId, idx);
  const children = resolveIds(idx.childrenOf.get(targetId) ?? [], idx.byId);

  const exclude = new Set([
    targetId,
    ...parents.map((p) => p.id),
    ...spouses.map((s) => s.person.id),
    ...siblings.map((p) => p.id),
    ...children.map((p) => p.id),
  ]);

  const filterNew = (ids) => resolveIds([...ids].filter((id) => !exclude.has(id)), idx.byId);

  return {
    parents,
    spouses,
    siblings,
    children,
    grandparents: filterNew(parents.flatMap((p) => idx.parentsOf.get(p.id) ?? [])),
    grandchildren: filterNew(children.flatMap((c) => idx.childrenOf.get(c.id) ?? [])),
    auntsUncles: filterNew(parents.flatMap((p) => getSiblings(p.id, idx).map((s) => s.id))),
    parentsInLaw: filterNew(spouses.flatMap((s) => idx.parentsOf.get(s.person.id) ?? [])),
    childrenInLaw: filterNew(children.flatMap((c) => (idx.spousesOf.get(c.id) ?? []).map((s) => s.id))),
    siblingsInLaw: filterNew([
      ...siblings.flatMap((s) => (idx.spousesOf.get(s.id) ?? []).map((x) => x.id)),
      ...spouses.flatMap((s) => getSiblings(s.person.id, idx).map((x) => x.id)),
    ]),
    circle1Ids: new Set([
      ...parents.map((p) => p.id),
      ...spouses.map((s) => s.person.id),
      ...siblings.map((p) => p.id),
      ...children.map((p) => p.id),
    ]),
  };
}

function searchPeople(graph, query) {
  const normQuery = normalizeText(query);
  if (!normQuery) return [];
  const tokens = normQuery.split(" ").filter(Boolean);

  const scored = [];
  for (const person of graph.people) {
    if (person.id === query || normalizeText(person.id) === normQuery) {
      scored.push({ person, score: 100 });
      continue;
    }
    const fields = [person.name, person.nameEn, person.previousLastName, person.previousLastNameEn].map(normalizeText);
    if (fields.some((f) => f === normQuery)) {
      scored.push({ person, score: 90 });
      continue;
    }
    const combined = fields.filter(Boolean).join(" ");
    if (combined.includes(normQuery)) {
      scored.push({ person, score: 75 });
      continue;
    }
    if (tokens.length > 0 && tokens.every((t) => combined.includes(t))) {
      scored.push({ person, score: 60 });
    }
  }

  return scored
    .sort((a, b) => b.score - a.score || (a.person.birthYear ?? 9999) - (b.person.birthYear ?? 9999))
    .map((s) => s.person);
}

function formatLifespan(person) {
  if (person.isAlive) return "חי/חיה";
  const b = person.birthYear ? String(person.birthYear) : "?";
  const d = person.deathYear ? String(person.deathYear) : "?";
  return `${b}–${d}`;
}

function formatPersonDeceased(person, extra) {
  const parts = [person.name];
  if (person.nameEn) parts.push(`(${person.nameEn})`);
  if (person.previousLastName || person.previousLastNameEn) {
    parts.push(`[שם נעורים/קודם: ${[person.previousLastName, person.previousLastNameEn].filter(Boolean).join(" / ")}]`);
  }
  parts.push(`· ${formatLifespan(person)}`);
  if (person.role) parts.push(`· ${person.role}`);
  if (person.birthCountry) parts.push(`· מוצא: ${person.birthCountry}`);
  if (person.burialPlace) parts.push(`· קבורה: ${person.burialPlace}`);
  if (person.hebrewBirthDate) parts.push(`· לידה עברית: ${person.hebrewBirthDate}`);
  if (person.hebrewDeathDate) parts.push(`· פטירה עברית: ${person.hebrewDeathDate}`);
  if (extra) parts.push(`· ${extra}`);
  parts.push(`(id: \`${person.id}\`)`);
  return parts.join(" ");
}

function formatPersonForExternal(person, circle, extra) {
  if (person.isAlive) {
    if (circle === 2) return null;
    const parts = [person.name];
    if (person.nameEn) parts.push(`(${person.nameEn})`);
    if (person.previousLastName || person.previousLastNameEn) {
      parts.push(`[née/prev: ${[person.previousLastName, person.previousLastNameEn].filter(Boolean).join(" / ")}]`);
    }
    if (person.role) parts.push(`— ${person.role}`);
    parts.push("[LIVING — exact dates/addresses omitted for privacy]");
    return parts.join(" ");
  }
  return formatPersonDeceased(person, extra);
}

function formatCircle2Group(label, people) {
  if (people.length === 0) return [];
  const deceased = people.filter((p) => !p.isAlive);
  const livingCount = people.length - deceased.length;
  const lines = deceased.map((p) => `- **${label}:** ${formatPersonDeceased(p)}`);
  if (livingCount > 0) {
    lines.push(`- **${label} (חיים):** ${livingCount} (שמות ותאריכים הושמטו לפרומפט חיצוני מטעמי פרטיות)`);
  }
  return lines;
}

function findSnippets(text, needles, maxSnippets = 6) {
  const normNeedles = needles.map(normalizeText).filter((n) => n.length >= 2);
  if (normNeedles.length === 0) return [];
  const lines = text.split(/\r?\n/);
  const hits = [];
  for (let i = 0; i < lines.length; i += 1) {
    const rawLine = lines[i].trim();
    if (!rawLine) continue;
    const normLine = normalizeText(rawLine);
    if (normNeedles.some((needle) => normLine.includes(needle))) {
      hits.push({
        line: i + 1,
        text: rawLine.length > 220 ? `${rawLine.slice(0, 217)}...` : rawLine,
      });
      if (hits.length >= maxSnippets) break;
    }
  }
  return hits;
}

async function scanPersonStories(targetId, needles) {
  const dir = path.join(ROOT_DIR, "lib/person-stories");
  const direct = [];
  const mentions = [];
  let indexRaw = "";

  try {
    indexRaw = await readFile(path.join(dir, "index.ts"), "utf8");
  } catch {
    // ignore
  }

  let files = [];
  try {
    files = (await readdir(dir)).sort();
  } catch {
    return { direct, mentions, tombstoneSnippets: [] };
  }

  for (const file of files) {
    if (!file.endsWith(".ts") || file.endsWith("-en.ts") || file.endsWith(".test.ts")) continue;
    if (file === "index.ts" || file === "types.ts") continue;
    const slug = file.slice(0, -3);
    const raw = await readFile(path.join(dir, file), "utf8");

    const topPersonIdMatch = raw.slice(0, 1200).match(/personId:\s*["']([^"']+)["']/);
    const primaryId = topPersonIdMatch?.[1];
    const isSecondary =
      targetId && indexRaw.includes(`secondaryPersonIds`) && new RegExp(`slug:\\s*\\w+\\.slug[\\s\\S]{0,300}${escapeRegex(targetId)}`).test(indexRaw);

    if (targetId && (primaryId === targetId || (isSecondary && indexRaw.includes(slug.replace(/-/g, ""))))) {
      direct.push({ slug, file: `lib/person-stories/${file}`, snippets: findSnippets(raw, ["openQuestions", "grade:", "nextSteps"], 4) });
      continue;
    }

    const byId = targetId && raw.includes(`"${targetId}"`) || (targetId && raw.includes(`'${targetId}'`));
    const snippets = findSnippets(raw, needles, 4);
    if (byId || snippets.length > 0) {
      mentions.push({ slug, file: `lib/person-stories/${file}`, byId: Boolean(byId), snippets });
    }
  }

  // Check tombstones in index.ts
  const tombstoneSnippets = targetId && indexRaw.includes(targetId)
    ? findSnippets(indexRaw, [targetId, ...needles.slice(0, 2)], 4)
    : [];

  return { direct, mentions, tombstoneSnippets };
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function computeGaps(person, circles) {
  const gaps = [];
  if (!person) return ["לא נמצאה רשומת אדם בגיליון החי (או שהסקריפט רץ במצב אופליין)."];
  if (!person.nameEn) gaps.push("חסר תעתיק שם באנגלית/לטינית (`nameEn`)");
  if (!person.birthYear && !person.birthDate) gaps.push("חסרה שנת/תאריך לידה לועזי");
  else if (!person.birthDate && !person.isAlive) gaps.push("קיימת שנת לידה בלבד, חסר תאריך לידה מדויק (יום/חודש)");
  if (!person.hebrewBirthDate && !person.isAlive) gaps.push("חסר תאריך לידה עברי");
  if (!person.birthCountry) gaps.push("חסרה ארץ/עיר לידה (`birthCountry`)");
  if (person.gender === "female" && !person.previousLastName) gaps.push("חסר שם נעורים/שם משפחה קודם (`previousLastName`)");
  if (!person.isAlive) {
    if (!person.deathYear) gaps.push("חסרה שנת פטירה לועזית");
    if (!person.hebrewDeathDate) gaps.push("חסר תאריך פטירה עברי");
    if (!person.burialPlace) gaps.push("חסר מקום קבורה (`burialPlace`)");
  }
  if (!person.lifeStory) gaps.push("חסר תקציר ביוגרפי בעץ (`lifeStory`)");

  if (circles) {
    if (circles.parents.length === 0) gaps.push("לא רשומים הורים בעץ");
    else if (circles.parents.length === 1) gaps.push(`רשום רק הורה אחד בעץ (${circles.parents[0].name})`);
    if (circles.spouses.length === 0 && !person.isAlive) gaps.push("לא רשומים בני/בנות זוג בעץ");
    const missingMarriage = circles.spouses.filter((s) => !s.hebrewMarriageDate);
    if (missingMarriage.length > 0 && !person.isAlive) {
      gaps.push(`חסר תאריך נישואין עברי עם: ${missingMarriage.map((s) => s.person.name).join(", ")}`);
    }
  }
  return gaps;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (!opts.id && !opts.query) {
    console.error("Usage: node extract-person-dossier.mjs <name-or-query> [--id <personId>] [--offline] [--json]");
    process.exit(1);
  }

  const vault = await loadVault();
  const bundle = opts.offline
    ? { graph: null, changeRequests: [], warning: "Offline mode enabled." }
    : await fetchLiveBundleReadOnly();

  const idx = bundle.graph ? buildRelIndex(bundle.graph) : null;
  let target = null;
  let targetId = opts.id ?? "";

  if (idx && bundle.graph) {
    if (opts.id) {
      target = idx.byId.get(opts.id) ?? null;
    } else {
      const matches = searchPeople(bundle.graph, opts.query);
      if (matches.length === 1) {
        target = matches[0];
        targetId = target.id;
      } else if (matches.length > 1) {
        const list = matches.slice(0, 15).map((m) => ({
          id: m.id,
          name: m.name,
          nameEn: m.nameEn,
          previousLastName: m.previousLastName,
          lifespan: formatLifespan(m),
          birthCountry: m.birthCountry,
          parents: (idx.parentsOf.get(m.id) ?? []).map((pid) => idx.byId.get(pid)?.name ?? pid),
          spouses: (idx.spousesOf.get(m.id) ?? []).map((s) => idx.byId.get(s.id)?.name ?? s.id),
        }));
        if (opts.json) {
          console.log(JSON.stringify({ status: "ambiguous", query: opts.query, matches: list }, null, 2));
        } else {
          console.log(`# נמצאו ${matches.length} התאמות עבור "${opts.query}" — נא לבחור מזהה עם \`--id\`\n`);
          for (const m of list) {
            const parents = m.parents.join(" ו־");
            const spouses = m.spouses.join(", ");
            console.log(
              `- **${m.name}**${m.nameEn ? ` (${m.nameEn})` : ""} · ${m.lifespan}${m.birthCountry ? ` · ${m.birthCountry}` : ""}${parents ? ` · הורים: ${parents}` : ""}${spouses ? ` · בני זוג: ${spouses}` : ""} · \`${m.id}\``,
            );
          }
        }
        process.exit(2);
      }
    }
  }

  const circles = target && idx ? extractCircles(target.id, idx) : null;
  const searchNeedles = Array.from(
    new Set(
      [
        opts.query,
        target?.name ?? "",
        target?.nameEn ?? "",
        target?.previousLastName && target?.name
          ? `${target.name.split(" ")[0]} ${target.previousLastName}`
          : "",
      ].filter((s) => s.trim().length >= 3),
    ),
  );

  const stories = await scanPersonStories(targetId, searchNeedles);
  const directSlugs = new Set(stories.direct.map((s) => s.slug));

  const directAssumptions = [];
  const relativeAssumptions = [];
  for (const a of vault.assumptions) {
    const pIds = a.personIds ?? [];
    const sSlugs = a.storySlugs ?? [];
    const isDirect =
      (targetId && pIds.includes(targetId)) ||
      sSlugs.some((s) => directSlugs.has(s)) ||
      searchNeedles.some((n) => normalizeText(`${a.title} ${a.statement}`).includes(normalizeText(n)));
    if (isDirect) directAssumptions.push(a);
    else if (circles && pIds.some((pid) => circles.circle1Ids.has(pid))) relativeAssumptions.push(a);
  }

  const directSources = [];
  const relativeSources = [];
  for (const s of vault.sources) {
    const pIds = s.personIds ?? [];
    const sSlugs = s.storySlugs ?? [];
    const isDirect =
      (targetId && pIds.includes(targetId)) ||
      sSlugs.some((sl) => directSlugs.has(sl)) ||
      searchNeedles.some((n) => normalizeText(`${s.title} ${s.notes ?? ""}`).includes(normalizeText(n)));
    if (isDirect) directSources.push(s);
    else if (circles && pIds.some((pid) => circles.circle1Ids.has(pid))) relativeSources.push(s);
  }

  const matchedDossiers = [];
  for (const d of vault.dossiers) {
    const byId = targetId && d.personIds.includes(targetId);
    const bySlug = d.storySlugs.some((sl) => directSlugs.has(sl));
    const snippets = findSnippets(d.content, searchNeedles, 8);
    if (byId || bySlug || snippets.length > 0) {
      matchedDossiers.push({
        dossier: d,
        matchType: [byId ? "personId" : "", bySlug ? "storySlug" : "", snippets.length > 0 ? "text" : ""]
          .filter(Boolean)
          .join("+"),
        snippets,
      });
    }
  }

  const matchedChangelog = vault.changelog.filter(
    (entry) =>
      (targetId && (entry.personIds ?? []).includes(targetId)) ||
      (entry.storySlugs ?? []).some((sl) => directSlugs.has(sl)),
  );

  let dynastySnippets = [];
  try {
    const storiesDataRaw = await readFile(path.join(ROOT_DIR, "lib/stories-data.ts"), "utf8");
    dynastySnippets = findSnippets(storiesDataRaw, searchNeedles, 8);
  } catch {
    // ignore
  }

  const relevantIds = new Set([...(targetId ? [targetId] : []), ...(circles ? [...circles.circle1Ids] : [])]);
  const pendingChanges = bundle.changeRequests.filter((cr) => {
    if (cr.status !== "pending") return false;
    if (cr.targetId && relevantIds.has(cr.targetId)) return true;
    const payloadStr = JSON.stringify(cr.payload);
    return [...relevantIds].some((rid) => payloadStr.includes(rid));
  });

  const gaps = computeGaps(target, circles);

  if (opts.json) {
    console.log(
      JSON.stringify(
        {
          status: target || directAssumptions.length || directSources.length || matchedDossiers.length ? "ok" : "not_found",
          warning: bundle.warning,
          query: opts.query,
          target,
          gaps,
          circles: circles
            ? {
                circle1: {
                  parents: circles.parents.map((p) => formatPersonForExternal(p, 1)),
                  spouses: circles.spouses.map((s) =>
                    formatPersonForExternal(s.person, 1, s.hebrewMarriageDate ? `נישואין: ${s.hebrewMarriageDate}` : undefined),
                  ),
                  siblings: circles.siblings.map((p) => formatPersonForExternal(p, 1)),
                  children: circles.children.map((p) => formatPersonForExternal(p, 1)),
                },
                circle2: {
                  grandparents: formatCircle2Group("סב/סבתא", circles.grandparents),
                  auntsUncles: formatCircle2Group("דוד/ה", circles.auntsUncles),
                  parentsInLaw: formatCircle2Group("חם/חמות", circles.parentsInLaw),
                  siblingsInLaw: formatCircle2Group("גיס/ה", circles.siblingsInLaw),
                  childrenInLaw: formatCircle2Group("חתן/כלה", circles.childrenInLaw),
                  grandchildren: formatCircle2Group("נכד/ה", circles.grandchildren),
                },
              }
            : null,
          pendingChanges,
          stories,
          dynastySnippets,
          directAssumptions,
          relativeAssumptionsCount: relativeAssumptions.length,
          directSources,
          relativeSourcesCount: relativeSources.length,
          matchedDossiers: matchedDossiers.map((m) => ({
            slug: m.dossier.slug,
            title: m.dossier.title,
            status: m.dossier.status,
            updatedAt: m.dossier.updatedAt,
            matchType: m.matchType,
            summary: m.dossier.summary,
            snippets: m.snippets,
          })),
          matchedChangelog,
        },
        null,
        2,
      ),
    );
    return;
  }

  const out = [];
  const heading = target ? `${target.name}${target.nameEn ? ` (${target.nameEn})` : ""}` : opts.query || opts.id;
  out.push(`# תמצית נתונים מהעץ ומהכספת: ${heading}`);
  if (bundle.warning) out.push(`\n> ⚠️ ${bundle.warning}`);
  if (target?.isAlive) {
    out.push(
      `\n> 🔒 **שים לב לפרטיות:** האדם עצמו מסומן בעץ כ**חי/חיה** (\`isAlive: true\`). אל תכלול תאריך לידה מדויק, כתובת או פרטים רגישים בפרומפט חיצוני.`,
    );
  }

  out.push("\n## 1. רשומת האדם בעץ (Google Sheet)");
  if (!target) {
    out.push(`- לא נמצאה רשומה תואמת בגיליון עבור \`${opts.id ?? opts.query}\`.`);
  } else {
    out.push(`- **ID:** \`${target.id}\``);
    out.push(`- **שם:** ${target.name}${target.nameEn ? ` / ${target.nameEn}` : ""}`);
    if (target.previousLastName || target.previousLastNameEn) {
      out.push(`- **שם נעורים/קודם:** ${[target.previousLastName, target.previousLastNameEn].filter(Boolean).join(" / ")}`);
    }
    out.push(`- **סטטוס:** ${target.isAlive ? "חי/חיה" : "נפטר/ה"} · **מגדר:** ${target.gender}`);
    if (target.role || target.roleEn) {
      out.push(`- **תפקיד/כינוי:** ${[target.role, target.roleEn].filter(Boolean).join(" / ")}`);
    }
    out.push(`- **לידה:** ${[target.birthDate ?? target.birthYear, target.hebrewBirthDate].filter(Boolean).join(" · ") || "לא ידוע"}`);
    if (target.birthCountry || target.birthCountryEn) {
      out.push(`- **ארץ/מקום לידה:** ${[target.birthCountry, target.birthCountryEn].filter(Boolean).join(" / ")}`);
    }
    if (!target.isAlive) {
      out.push(`- **פטירה:** ${[target.deathYear, target.hebrewDeathDate].filter(Boolean).join(" · ") || "לא ידוע"}`);
      if (target.burialPlace || target.burialPlaceEn) {
        out.push(`- **מקום קבורה:** ${[target.burialPlace, target.burialPlaceEn].filter(Boolean).join(" / ")}`);
      }
    }
    if (target.significantDates.length > 0) {
      out.push(`- **תאריכים משמעותיים:** ${target.significantDates.map((d) => `${d.label}: ${d.date}`).join(" | ")}`);
    }
    if (target.lifeStory) out.push(`- **lifeStory (בעץ):** ${target.lifeStory}`);
  }

  out.push("\n## 2. פערים אוטומטיים שזוהו");
  for (const gap of gaps) out.push(`- ${gap}`);

  if (circles) {
    out.push("\n## 3. מעגל ראשון (מסונן לפרטיות עבור פרומפט חיצוני)");
    const addC1 = (label, items) => {
      if (items.length === 0) {
        out.push(`- **${label}:** אין רשומים`);
        return;
      }
      for (const item of items) {
        const line = formatPersonForExternal(item.person, 1, item.extra);
        if (line) out.push(`- **${label}:** ${line}`);
      }
    };
    addC1("הורה", circles.parents.map((p) => ({ person: p })));
    addC1(
      "בן/בת זוג",
      circles.spouses.map((s) => ({
        person: s.person,
        extra: s.hebrewMarriageDate ? `נישואין: ${s.hebrewMarriageDate}` : undefined,
      })),
    );
    addC1("אח/אחות", circles.siblings.map((p) => ({ person: p })));
    addC1("ילד/ה", circles.children.map((p) => ({ person: p })));

    out.push("\n## 4. מעגל שני — FAN Club (נפטרים מלא, חיים כספירה בלבד)");
    const c2Lines = [
      ...formatCircle2Group("סב/סבתא", circles.grandparents),
      ...formatCircle2Group("דוד/ה", circles.auntsUncles),
      ...formatCircle2Group("חם/חמות", circles.parentsInLaw),
      ...formatCircle2Group("גיס/ה", circles.siblingsInLaw),
      ...formatCircle2Group("חתן/כלה", circles.childrenInLaw),
      ...formatCircle2Group("נכד/ה", circles.grandchildren),
    ];
    if (c2Lines.length === 0) out.push("- אין קרובי מעגל שני רשומים.");
    else out.push(...c2Lines);
  }

  if (pendingChanges.length > 0) {
    out.push("\n## 5. בקשות שינוי ממתינות (`ChangeRequests` — pending)");
    for (const cr of pendingChanges) {
      out.push(`- \`${cr.id}\` · ${cr.action} · target: \`${cr.targetId ?? "-"}\` · ${cr.note ?? "(ללא הערה)"}`);
    }
  }

  out.push("\n## 6. סיפור חיים ואזכורים באתר");
  if (stories.direct.length > 0) {
    for (const s of stories.direct) out.push(`- **סיפור אישי קיים:** \`${s.file}\` (לקרוא את \`findings\` / \`openQuestions\` / \`deepDives\`)`);
  } else {
    out.push("- אין כרגע סיפור חיים אישי ייעודי ב-`lib/person-stories/`.");
  }
  if (stories.tombstoneSnippets.length > 0) {
    out.push("- **אזכור/מצבה ב-`lib/person-stories/index.ts`:**");
    for (const hit of stories.tombstoneSnippets) out.push(`  - L${hit.line}: ${hit.text}`);
  }
  if (stories.mentions.length > 0) {
    out.push("- **אזכורים בסיפורים אישיים אחרים:**");
    for (const m of stories.mentions) {
      out.push(`  - \`${m.file}\`${m.byId ? " (תואם personId)" : ""}`);
      for (const hit of m.snippets.slice(0, 3)) out.push(`    - L${hit.line}: ${hit.text}`);
    }
  }
  if (dynastySnippets.length > 0) {
    out.push("- **אזכורים ב-`lib/stories-data.ts`:**");
    for (const hit of dynastySnippets) out.push(`  - L${hit.line}: ${hit.text}`);
  }

  out.push(`\n## 7. השערות מחקר (assumptions.json) — ${directAssumptions.length} ישירות, ${relativeAssumptions.length} של מעגל ראשון`);
  if (directAssumptions.length === 0) {
    out.push("- אין השערות מקושרות ישירות.");
  } else {
    for (const a of directAssumptions) {
      out.push(`- \`${a.id}\` [${a.status} / ${a.confidence}] **${a.title}**`);
      out.push(`  - טענה: ${a.statement}`);
      if (a.resolutionNote) out.push(`  - הכרעה: ${a.resolutionNote}`);
      if ((a.nextSteps ?? []).length > 0) out.push(`  - צעדי המשך: ${a.nextSteps.join(" | ")}`);
    }
  }
  const openRelAssumptions = relativeAssumptions.filter((a) => a.status === "open" || a.status === "investigating");
  if (openRelAssumptions.length > 0) {
    out.push(`- **השערות פתוחות אצל קרובי מעגל ראשון (${openRelAssumptions.length}):**`);
    for (const a of openRelAssumptions.slice(0, 8)) {
      out.push(`  - \`${a.id}\` [${a.status}/${a.confidence}] ${a.title}`);
    }
  }

  out.push(`\n## 8. מקורות רשומים (sources.json) — ${directSources.length} ישירים, ${relativeSources.length} של מעגל ראשון`);
  if (directSources.length === 0) {
    out.push("- אין מקורות מקושרים ישירות.");
  } else {
    for (const s of directSources) {
      const extras = [
        s.kind,
        s.archive,
        s.date,
        s.url ? `[URL](${s.url})` : "",
        s.filePath ? `סריקה פרטית מקומית: \`research/files/${s.filePath}\`` : "",
      ].filter(Boolean);
      out.push(`- \`${s.id}\` **${s.title}** (${extras.join(" · ")})`);
      if (s.notes) out.push(`  - הערה: ${s.notes}`);
    }
  }

  out.push(`\n## 9. תיקי מחקר (research/dossiers/*.md) — ${matchedDossiers.length} התאמות`);
  if (matchedDossiers.length === 0) {
    out.push("- אין תיקי מחקר תואמים.");
  } else {
    for (const m of matchedDossiers) {
      out.push(`- \`research/dossiers/${m.dossier.slug}.md\` [${m.dossier.status} · ${m.matchType} · עודכן ${m.dossier.updatedAt}] — **${m.dossier.title}**`);
      if (m.dossier.summary) out.push(`  - תקציר: ${m.dossier.summary}`);
      for (const hit of m.snippets.slice(0, 5)) out.push(`  - L${hit.line}: ${hit.text}`);
    }
  }

  if (matchedChangelog.length > 0) {
    out.push(`\n## 10. היסטוריית שינויים (changelog.json) — ${matchedChangelog.length} רשומות`);
    for (const entry of matchedChangelog.slice(-5)) {
      out.push(`- ${entry.date} [${entry.type}] **${entry.title}** — ${entry.summary}`);
    }
  }

  console.log(out.join("\n"));
}

main().catch((error) => {
  console.error("extract-person-dossier error:", error instanceof Error ? error.message : error);
  process.exit(1);
});
