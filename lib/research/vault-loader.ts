import { access, readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { z } from "zod";
import { getAllPersonStorySlugs } from "../person-stories";
import {
  researchAssumptionSchema,
  researchChangelogEntrySchema,
  researchDossierSchema,
  researchSourceSchema,
  researchVaultSchema,
  type ResearchDossier,
  type ResearchVault,
} from "./vault-schema";

const ALLOWED_FILE_MIME_TYPES: Record<string, string> = {
  ".pdf": "application/pdf",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".txt": "text/plain; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".csv": "text/csv; charset=utf-8",
};

function stripWrappingQuotes(value: string): string {
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

/**
 * Lightweight zero-dependency YAML-subset frontmatter parser for research dossiers.
 * Supports `key: value`, inline arrays `key: [a, b]`, and multiline `- item` lists.
 */
export function parseDossierMarkdown(slug: string, raw: string): ResearchDossier {
  const normalized = raw.replace(/\r\n/g, "\n");
  const match = normalized.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!match) {
    throw new Error(`Dossier "${slug}.md" is missing YAML frontmatter (--- ... ---)`);
  }

  const [, frontmatterBlock, body] = match;
  const meta: Record<string, string | string[]> = {};
  let currentListKey: string | null = null;

  for (const rawLine of frontmatterBlock.split("\n")) {
    const line = rawLine.trimEnd();
    if (!line.trim() || line.trim().startsWith("#")) continue;

    const listMatch = line.match(/^\s*-\s+(.+)$/);
    if (listMatch && currentListKey) {
      const existing = meta[currentListKey];
      const item = stripWrappingQuotes(listMatch[1]);
      if (Array.isArray(existing)) {
        existing.push(item);
      } else {
        meta[currentListKey] = [item];
      }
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
      continue;
    }

    if (trimmedVal.startsWith("[") && trimmedVal.endsWith("]")) {
      const inner = trimmedVal.slice(1, -1).trim();
      meta[key] = inner
        ? inner
            .split(",")
            .map((part) => stripWrappingQuotes(part))
            .filter(Boolean)
        : [];
      continue;
    }

    meta[key] = stripWrappingQuotes(trimmedVal);
  }

  return researchDossierSchema.parse({
    slug,
    title: meta.title,
    status: meta.status || "active",
    personIds: Array.isArray(meta.personIds) ? meta.personIds : [],
    storySlugs: Array.isArray(meta.storySlugs) ? meta.storySlugs : [],
    tags: Array.isArray(meta.tags) ? meta.tags : [],
    updatedAt: meta.updatedAt,
    summary: typeof meta.summary === "string" && meta.summary ? meta.summary : undefined,
    content: body.trim(),
  });
}

async function readJsonFile<T>(filePath: string, schema: z.ZodType<T>): Promise<T> {
  const raw = await readFile(filePath, "utf8");
  const parsed: unknown = JSON.parse(raw);
  return schema.parse(parsed);
}

export function getResearchDir(rootDir: string = process.cwd()): string {
  return path.join(rootDir, "research");
}

export async function loadResearchVault(rootDir: string = process.cwd()): Promise<ResearchVault> {
  const researchDir = getResearchDir(rootDir);

  const [assumptions, sources, changelog] = await Promise.all([
    readJsonFile(path.join(researchDir, "assumptions.json"), z.array(researchAssumptionSchema)),
    readJsonFile(path.join(researchDir, "sources.json"), z.array(researchSourceSchema)),
    readJsonFile(path.join(researchDir, "changelog.json"), z.array(researchChangelogEntrySchema)),
  ]);

  const dossiersDir = path.join(researchDir, "dossiers");
  let dossierFiles: string[] = [];
  try {
    const entries = await readdir(dossiersDir);
    dossierFiles = entries
      .filter((name) => name.endsWith(".md") && !name.startsWith("_"))
      .sort();
  } catch {
    dossierFiles = [];
  }

  const dossiers = await Promise.all(
    dossierFiles.map(async (filename) => {
      const slug = filename.replace(/\.md$/i, "");
      const raw = await readFile(path.join(dossiersDir, filename), "utf8");
      return parseDossierMarkdown(slug, raw);
    }),
  );

  // Sort changelog newest-first and dossiers most-recently-updated first.
  const sortedChangelog = [...changelog].sort((a, b) => b.date.localeCompare(a.date));
  const sortedDossiers = [...dossiers].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  return researchVaultSchema.parse({
    assumptions,
    sources,
    changelog: sortedChangelog,
    dossiers: sortedDossiers,
  });
}

export interface ResolvedResearchFile {
  absolutePath: string;
  mimeType: string;
  fileName: string;
}

/**
 * Safely resolves a relative path inside `research/files/`, blocking path traversal,
 * hidden dotfiles, and unsupported file extensions.
 */
export function resolveResearchFilePath(
  relativePath: string,
  rootDir: string = process.cwd(),
): ResolvedResearchFile | null {
  if (!relativePath || relativePath.includes("\0") || relativePath.includes("\\")) {
    return null;
  }
  if (relativePath.startsWith("/") || /^[A-Za-z]:/.test(relativePath)) {
    return null;
  }

  const segments = relativePath.split("/").filter(Boolean);
  if (segments.length === 0) return null;
  if (segments.some((seg) => seg === "." || seg === ".." || seg.startsWith("."))) {
    return null;
  }

  const filesRoot = path.resolve(getResearchDir(rootDir), "files");
  const candidate = path.resolve(filesRoot, ...segments);

  const relativeFromRoot = path.relative(filesRoot, candidate);
  if (
    !relativeFromRoot ||
    relativeFromRoot.startsWith("..") ||
    path.isAbsolute(relativeFromRoot)
  ) {
    return null;
  }

  const ext = path.extname(candidate).toLowerCase();
  const mimeType = ALLOWED_FILE_MIME_TYPES[ext];
  if (!mimeType) {
    return null;
  }

  return {
    absolutePath: candidate,
    mimeType,
    fileName: path.basename(candidate),
  };
}

export interface VaultIntegrityResult {
  ok: boolean;
  errors: string[];
}

export async function validateResearchVaultIntegrity(
  vault: ResearchVault,
  rootDir: string = process.cwd(),
): Promise<VaultIntegrityResult> {
  const errors: string[] = [];
  const validStorySlugs = new Set(getAllPersonStorySlugs());

  const sourceIds = new Set<string>();
  for (const source of vault.sources) {
    if (sourceIds.has(source.id)) {
      errors.push(`Duplicate source id: "${source.id}"`);
    }
    sourceIds.add(source.id);

    for (const slug of source.storySlugs) {
      if (!validStorySlugs.has(slug)) {
        errors.push(`Source "${source.id}" references unknown storySlug "${slug}"`);
      }
    }

    if (source.filePath) {
      const resolved = resolveResearchFilePath(source.filePath, rootDir);
      if (!resolved) {
        errors.push(`Source "${source.id}" has invalid or disallowed filePath "${source.filePath}"`);
      } else {
        try {
          await access(resolved.absolutePath);
        } catch {
          errors.push(`Source "${source.id}" references missing file "research/files/${source.filePath}"`);
        }
      }
    }
  }

  const assumptionIds = new Set<string>();
  for (const assumption of vault.assumptions) {
    if (assumptionIds.has(assumption.id)) {
      errors.push(`Duplicate assumption id: "${assumption.id}"`);
    }
    assumptionIds.add(assumption.id);

    for (const sourceId of assumption.sourceIds) {
      if (!sourceIds.has(sourceId)) {
        errors.push(`Assumption "${assumption.id}" references unknown sourceId "${sourceId}"`);
      }
    }
    for (const slug of assumption.storySlugs) {
      if (!validStorySlugs.has(slug)) {
        errors.push(`Assumption "${assumption.id}" references unknown storySlug "${slug}"`);
      }
    }
  }

  const changelogIds = new Set<string>();
  for (const entry of vault.changelog) {
    if (changelogIds.has(entry.id)) {
      errors.push(`Duplicate changelog id: "${entry.id}"`);
    }
    changelogIds.add(entry.id);

    for (const sourceId of entry.sourceIds) {
      if (!sourceIds.has(sourceId)) {
        errors.push(`Changelog "${entry.id}" references unknown sourceId "${sourceId}"`);
      }
    }
    for (const assumptionId of entry.assumptionIds) {
      if (!assumptionIds.has(assumptionId)) {
        errors.push(`Changelog "${entry.id}" references unknown assumptionId "${assumptionId}"`);
      }
    }
    for (const slug of entry.storySlugs) {
      if (!validStorySlugs.has(slug)) {
        errors.push(`Changelog "${entry.id}" references unknown storySlug "${slug}"`);
      }
    }
  }

  for (const dossier of vault.dossiers) {
    for (const slug of dossier.storySlugs) {
      if (!validStorySlugs.has(slug)) {
        errors.push(`Dossier "${dossier.slug}" references unknown storySlug "${slug}"`);
      }
    }
  }

  return { ok: errors.length === 0, errors };
}
