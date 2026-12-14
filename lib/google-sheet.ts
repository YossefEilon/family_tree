import { personSchema, relationshipSchema, type FamilyGraph, type Person, type Relationship } from "./domain";
import { normalizeGender } from "./portraits";
import {
  changeRequestSchema,
  type ChangeRequest,
  type DirectAdminChangeInput,
  type SubmitChangeRequestInput,
} from "./changes";

const API_URL = "/api/google-sheet";
const MAX_RETRIES = 3;
const RETRY_DELAY_MS = 500;

export class GoogleSheetRequestError extends Error {
  constructor(public readonly status?: number) {
    super(status ? `Google Sheets request failed (${status})` : "Google Sheets request failed");
    this.name = "GoogleSheetRequestError";
  }
}

type SheetPerson = Record<string, unknown>;

function uniqueRelationships(relationships: FamilyGraph["relationships"]): FamilyGraph["relationships"] {
  const seen = new Set<string>();
  return relationships.filter(link => {
    const key = `${link.familyId}|${link.sourceId}|${link.targetId}|${link.type}|${link.hebrewMarriageDate ?? ""}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function yearFrom(value: unknown): number | undefined {
  const match = String(value ?? "").match(/\b(\d{4})\b/);
  return match ? Number(match[1]) : undefined;
}

function birthDateFrom(value: unknown): string | undefined {
  const text = String(value ?? "").trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) return text;
  const match = text.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  return match ? `${match[3]}-${match[2]}-${match[1]}` : undefined;
}

function birthDateForStorage(value: string | undefined): string {
  if (!value) return "";
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return match ? `${match[3]}/${match[2]}/${match[1]}` : value;
}

function significantDatesFrom(value: unknown): Person["significantDates"] {
  if (Array.isArray(value)) return value as Person["significantDates"];
  if (typeof value !== "string" || !value.trim()) return [];
  try {
    const parsed: unknown = JSON.parse(value);
    return Array.isArray(parsed) ? parsed as Person["significantDates"] : [];
  } catch {
    return [];
  }
}

function isAliveFrom(value: unknown, hasDeath: boolean): boolean {
  if (typeof value === "boolean") return value;
  if (typeof value === "string") {
    const normalized = value.trim().toLowerCase();
    if (normalized === "false" || normalized === "0" || normalized === "no") return false;
    if (normalized === "true" || normalized === "1" || normalized === "yes") return true;
    if (normalized === "") return !hasDeath;
  }
  if (value === undefined || value === null) return !hasDeath;
  return Boolean(value);
}

function toPerson(raw: SheetPerson): Person {
  const birthDate = birthDateFrom(raw.birthDate ?? raw.birth);
  const deathYear = yearFrom(raw.deathYear ?? raw.death);
  return {
    id: String(raw.id), familyId: String(raw.familyId ?? "default"), name: String(raw.name ?? ""),
    nameEn: String(raw.nameEn ?? "") || undefined,
    previousLastName: String(raw.previousLastName ?? "") || undefined,
    previousLastNameEn: String(raw.previousLastNameEn ?? "") || undefined,
    role: String(raw.role ?? "") || undefined,
    roleEn: String(raw.roleEn ?? "") || undefined,
    birthDate, birthYear: yearFrom(raw.birthYear ?? birthDate ?? raw.birth), hebrewBirthDate: String(raw.hebrewBirthDate ?? "") || undefined,
    deathYear, hebrewDeathDate: String(raw.hebrewDeathDate ?? "") || undefined,
    significantDates: significantDatesFrom(raw.significantDates),
    isAlive: isAliveFrom(raw.isAlive, Boolean(raw.death || deathYear !== undefined)),
    gender: normalizeGender(typeof raw.gender === "string" ? raw.gender : undefined),
    birthCountry: String(raw.birthCountry ?? "") || undefined,
    birthCountryEn: String(raw.birthCountryEn ?? "") || undefined,
    burialPlace: String(raw.burialPlace ?? "") || undefined,
    burialPlaceEn: String(raw.burialPlaceEn ?? "") || undefined,
    lifeStory: String(raw.lifeStory ?? "") || undefined,
    lifeStoryEn: String(raw.lifeStoryEn ?? "") || undefined,
    profileImageUrl: typeof (raw.profileImageUrl ?? raw.profilePic ?? raw.image) === "string" ? String(raw.profileImageUrl ?? raw.profilePic ?? raw.image) || undefined : undefined,
  };
}

export type GoogleSheetBundle = {
  graph: FamilyGraph;
  changeRequests: ChangeRequest[];
};

let memoryCachedGraph: FamilyGraph | null = null;
let memoryCachedChangeRequests: ChangeRequest[] | null = null;

export function getCachedGoogleSheetGraph(): FamilyGraph | null {
  if (memoryCachedGraph) return memoryCachedGraph;
  if (typeof window !== "undefined") {
    try {
      const stored = sessionStorage.getItem("family_tree_cached_graph");
      if (stored) {
        memoryCachedGraph = JSON.parse(stored) as FamilyGraph;
        return memoryCachedGraph;
      }
    } catch {
      // sessionStorage unavailable
    }
  }
  return null;
}

export function getCachedChangeRequests(): ChangeRequest[] {
  if (memoryCachedChangeRequests) return memoryCachedChangeRequests;
  if (typeof window !== "undefined") {
    try {
      const stored = sessionStorage.getItem("family_tree_cached_changes");
      if (stored) {
        memoryCachedChangeRequests = JSON.parse(stored) as ChangeRequest[];
        return memoryCachedChangeRequests;
      }
    } catch {
      // sessionStorage unavailable
    }
  }
  return [];
}

export function setCachedGoogleSheetGraph(graph: FamilyGraph): void {
  memoryCachedGraph = graph;
  if (typeof window !== "undefined") {
    try {
      sessionStorage.setItem("family_tree_cached_graph", JSON.stringify(graph));
    } catch {
      // sessionStorage unavailable
    }
  }
}

export function setCachedChangeRequests(changeRequests: ChangeRequest[]): void {
  memoryCachedChangeRequests = changeRequests;
  if (typeof window !== "undefined") {
    try {
      sessionStorage.setItem("family_tree_cached_changes", JSON.stringify(changeRequests));
    } catch {
      // sessionStorage unavailable
    }
  }
}

function parseJsonColumn(value: unknown): unknown {
  if (value === undefined || value === null || value === "") return undefined;
  if (typeof value === "object") return value;
  if (typeof value !== "string") return undefined;
  try {
    return JSON.parse(value);
  } catch {
    return undefined;
  }
}

export function parseGoogleSheetChangeRequests(rawList: unknown): ChangeRequest[] {
  if (!Array.isArray(rawList)) return [];
  const parsed: ChangeRequest[] = [];
  const seenIds = new Set<string>();
  for (const raw of rawList) {
    if (!raw || typeof raw !== "object") continue;
    const row = raw as Record<string, unknown>;
    const id = String(row.id ?? "").trim();
    if (!id || seenIds.has(id)) continue;
    const payload = parseJsonColumn(row.payload ?? row.payloadJson) ?? {};
    const before = parseJsonColumn(row.before ?? row.beforeJson);
    const candidate = {
      id,
      status: String(row.status ?? "").trim(),
      action: String(row.action ?? "").trim(),
      targetId: String(row.targetId ?? "").trim() || undefined,
      submittedBy: String(row.submittedBy ?? "").trim(),
      note: String(row.note ?? "").trim() || undefined,
      payload,
      before,
      createdAt: String(row.createdAt ?? "").trim(),
      reviewedAt: String(row.reviewedAt ?? "").trim() || undefined,
      reviewedBy: String(row.reviewedBy ?? "").trim() || undefined,
    };
    const result = changeRequestSchema.safeParse(candidate);
    if (result.success) {
      seenIds.add(result.data.id);
      parsed.push(result.data);
    }
  }
  return parsed;
}

export function serializeChangeRequestForSheet(request: ChangeRequest): Record<string, string> {
  return {
    id: request.id,
    status: request.status,
    action: request.action,
    targetId: request.targetId ?? "",
    submittedBy: request.submittedBy,
    note: request.note ?? "",
    payloadJson: JSON.stringify(request.payload),
    beforeJson: request.before ? JSON.stringify(request.before) : "",
    createdAt: request.createdAt,
    reviewedAt: request.reviewedAt ?? "",
    reviewedBy: request.reviewedBy ?? "",
  };
}

export async function fetchGoogleSheetBundle(): Promise<GoogleSheetBundle> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt += 1) {
    try {
      const response = await fetch(API_URL, { cache: "no-store" });
      if (response.ok) {
        const data = await response.json() as {
          nodes?: SheetPerson[];
          links?: Record<string, unknown>[];
          changeRequests?: unknown[];
        };
        const graph = parseGoogleSheetGraph(data);
        const changeRequests = parseGoogleSheetChangeRequests(data.changeRequests);
        setCachedGoogleSheetGraph(graph);
        setCachedChangeRequests(changeRequests);
        return { graph, changeRequests };
      }
      lastError = new GoogleSheetRequestError(response.status);
    } catch (error) {
      lastError = error;
    }
    if (attempt < MAX_RETRIES) await new Promise(resolve => window.setTimeout(resolve, RETRY_DELAY_MS * 2 ** attempt));
  }
  throw lastError instanceof Error ? lastError : new GoogleSheetRequestError();
}

export async function fetchGoogleSheetGraph(): Promise<FamilyGraph> {
  const bundle = await fetchGoogleSheetBundle();
  return bundle.graph;
}

function toRelationship(link: Record<string, unknown>): Relationship {
  return {
    familyId: String(link.familyId ?? "default"),
    sourceId: String(typeof link.source === "object" ? (link.source as SheetPerson).id : link.source),
    targetId: String(typeof link.target === "object" ? (link.target as SheetPerson).id : link.target),
    type: (link.type === "spouse" ? "spouse" : "parent") as "parent" | "spouse",
    hebrewMarriageDate: String(link.hebrewMarriageDate ?? "") || undefined,
  };
}

export function parseGoogleSheetGraph(data: { nodes?: SheetPerson[]; links?: Record<string, unknown>[] }): FamilyGraph {
  // Google Sheets commonly includes empty rows in the exported range.
  // They are not family members and must not be passed to the strict schema.
  const nodes = (data.nodes ?? []).filter(raw => String(raw.id ?? "").trim() && String(raw.name ?? "").trim());
  // Validate each row on its own: a single malformed row (bad date, bad image
  // URL, duplicate id) must never take down the whole tree.
  const people: Person[] = [];
  const seenIds = new Set<string>();
  let skippedPeople = 0;
  for (const raw of nodes) {
    const parsed = personSchema.safeParse(toPerson(raw));
    if (!parsed.success || seenIds.has(parsed.data.id)) {
      skippedPeople += 1;
      continue;
    }
    seenIds.add(parsed.data.id);
    people.push(parsed.data);
  }
  const validIds = new Set(people.map(person => person.id));
  const relationships: Relationship[] = [];
  let skippedRelationships = 0;
  for (const link of uniqueRelationships((data.links ?? []).map(toRelationship))) {
    const parsed = relationshipSchema.safeParse(link);
    if (!parsed.success || !validIds.has(parsed.data.sourceId) || !validIds.has(parsed.data.targetId)) {
      skippedRelationships += 1;
      continue;
    }
    relationships.push(parsed.data);
  }
  if (people.length === 0) {
    // Preserve the previous behavior when nothing usable remains: the UI shows its error screen.
    throw new Error(`Could not parse any people from the sheet data (${skippedPeople} rows skipped)`);
  }
  if (skippedPeople > 0 || skippedRelationships > 0) {
    console.warn(`[family-tree] skipped ${skippedPeople} invalid people and ${skippedRelationships} invalid relationships from the sheet data`);
  }
  const allRelationships = [...relationships];
  const hasRelationship = (sourceId: string, targetId: string, type: "parent" | "spouse") =>
    allRelationships.some(link => link.sourceId === sourceId && link.targetId === targetId && link.type === type);

  const spouseCount = new Map<string, number>();
  for (const rel of relationships) {
    if (rel.type !== "spouse") continue;
    spouseCount.set(rel.sourceId, (spouseCount.get(rel.sourceId) ?? 0) + 1);
    spouseCount.set(rel.targetId, (spouseCount.get(rel.targetId) ?? 0) + 1);
  }

  const explicitParentCount = new Map<string, number>();
  for (const rel of relationships) {
    if (rel.type !== "parent") continue;
    explicitParentCount.set(rel.targetId, (explicitParentCount.get(rel.targetId) ?? 0) + 1);
  }

  // Only infer a missing co-parent for monogamous couples (1 spouse each) when
  // the child does not already have two explicit parents, so children of
  // multi-spouse parents are never assigned to the wrong spouse.
  for (const spouse of relationships.filter(link => link.type === "spouse")) {
    if ((spouseCount.get(spouse.sourceId) ?? 0) !== 1 || (spouseCount.get(spouse.targetId) ?? 0) !== 1) {
      continue;
    }
    const sharedChildren = allRelationships.filter(link => link.type === "parent" && link.sourceId === spouse.sourceId).map(link => link.targetId);
    for (const childId of sharedChildren) {
      if ((explicitParentCount.get(childId) ?? 0) < 2 && !hasRelationship(spouse.targetId, childId, "parent")) {
        allRelationships.push({ familyId: spouse.familyId, sourceId: spouse.targetId, targetId: childId, type: "parent" });
      }
    }
    const reverseChildren = allRelationships.filter(link => link.type === "parent" && link.sourceId === spouse.targetId).map(link => link.targetId);
    for (const childId of reverseChildren) {
      if ((explicitParentCount.get(childId) ?? 0) < 2 && !hasRelationship(spouse.sourceId, childId, "parent")) {
        allRelationships.push({ familyId: spouse.familyId, sourceId: spouse.sourceId, targetId: childId, type: "parent" });
      }
    }
  }
  return { people, relationships: uniqueRelationships(allRelationships) };
}

export function serializeGraphForSheet(graph: FamilyGraph): {
  nodes: Record<string, unknown>[];
  links: Record<string, unknown>[];
} {
  const nodes = graph.people.map(person => ({
    id: person.id, name: person.name, nameEn: person.nameEn ?? "",
    previousLastName: person.previousLastName ?? "", previousLastNameEn: person.previousLastNameEn ?? "",
    role: person.role ?? "", roleEn: person.roleEn ?? "",
    birth: birthDateForStorage(person.birthDate) || String(person.birthYear ?? ""), birthDate: birthDateForStorage(person.birthDate), hebrewBirthDate: person.hebrewBirthDate ?? "", hebrewDeathDate: person.hebrewDeathDate ?? "", significantDates: person.significantDates, death: person.deathYear?.toString() ?? "", isAlive: person.isAlive,
    gender: person.gender,
    birthCountry: person.birthCountry ?? "", birthCountryEn: person.birthCountryEn ?? "",
    burialPlace: person.burialPlace ?? "", burialPlaceEn: person.burialPlaceEn ?? "",
    lifeStory: person.lifeStory ?? "", lifeStoryEn: person.lifeStoryEn ?? "",
    profilePic: person.profileImageUrl ?? "", profileImageUrl: person.profileImageUrl ?? "", level: 0,
  }));
  const links = uniqueRelationships(graph.relationships).map(link => ({
    source: link.sourceId,
    target: link.targetId,
    type: link.type,
    hebrewMarriageDate: link.hebrewMarriageDate ?? "",
  }));
  return { nodes, links };
}

export async function saveGoogleSheetGraph(graph: FamilyGraph): Promise<void> {
  setCachedGoogleSheetGraph(graph);
  const { nodes, links } = serializeGraphForSheet(graph);
  const response = await fetch(API_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ nodes, links }) });
  if (!response.ok) throw new Error(`Google Sheets save failed (${response.status})`);
}

export async function submitChangeRequest(input: SubmitChangeRequestInput): Promise<ChangeRequest> {
  const response = await fetch("/api/changes", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const body = await response.json().catch(() => ({})) as { request?: ChangeRequest; error?: string };
  if (!response.ok || !body.request) {
    throw new Error(body.error || `Failed to submit change (${response.status})`);
  }
  return body.request;
}

export async function applyDirectAdminChange(
  input: DirectAdminChangeInput,
): Promise<{ graph: FamilyGraph; changeRequests: ChangeRequest[]; request: ChangeRequest }> {
  const response = await fetch("/api/changes/admin", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const body = await response.json().catch(() => ({})) as {
    graph?: FamilyGraph;
    changeRequests?: ChangeRequest[];
    request?: ChangeRequest;
    error?: string;
  };
  if (!response.ok || !body.graph || !body.changeRequests || !body.request) {
    throw new Error(body.error || `Failed to save admin change (${response.status})`);
  }
  setCachedGoogleSheetGraph(body.graph);
  setCachedChangeRequests(body.changeRequests);
  return { graph: body.graph, changeRequests: body.changeRequests, request: body.request };
}

export async function reviewChangeRequest(
  id: string,
  decision: "approve" | "reject" | "revert",
): Promise<{ graph: FamilyGraph; changeRequests: ChangeRequest[] }> {
  const response = await fetch(`/api/changes/${encodeURIComponent(id)}/review`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ decision }),
  });
  const body = await response.json().catch(() => ({})) as {
    graph?: FamilyGraph;
    changeRequests?: ChangeRequest[];
    error?: string;
  };
  if (!response.ok || !body.graph || !body.changeRequests) {
    throw new Error(body.error || `Failed to ${decision} change (${response.status})`);
  }
  setCachedGoogleSheetGraph(body.graph);
  setCachedChangeRequests(body.changeRequests);
  return { graph: body.graph, changeRequests: body.changeRequests };
}

export async function reviewChangeRequestsBatch(
  items: Array<{ id: string; decision: "approve" | "reject" | "revert" }>,
): Promise<{ graph: FamilyGraph; changeRequests: ChangeRequest[] }> {
  const response = await fetch("/api/changes/batch-review", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ items }),
  });
  const body = await response.json().catch(() => ({})) as {
    graph?: FamilyGraph;
    changeRequests?: ChangeRequest[];
    error?: string;
  };
  if (!response.ok || !body.graph || !body.changeRequests) {
    throw new Error(body.error || `Failed to submit batch review (${response.status})`);
  }
  setCachedGoogleSheetGraph(body.graph);
  setCachedChangeRequests(body.changeRequests);
  return { graph: body.graph, changeRequests: body.changeRequests };
}
