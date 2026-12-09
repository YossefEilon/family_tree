import { descendants, type FamilyGraph, type Person, type Relationship } from "../domain";
import { calculateFamilyLayout } from "../layout";
import { hasUnifiedPortrait } from "../portraits";

export interface SpouseLink {
  spouseId: string;
  hebrewMarriageDate?: string;
}

export interface ResearchGraphIndex {
  graph: FamilyGraph;
  peopleById: Map<string, Person>;
  parentsOf: Map<string, string[]>;
  childrenOf: Map<string, string[]>;
  spousesOf: Map<string, SpouseLink[]>;
  generationById: Map<string, number>;
  maxGeneration: number;
  descendantCountOf: Map<string, number>;
}

/**
 * Normalizes a person's name (Hebrew or Latin) for comparison and deduplication.
 * Strips Hebrew niqqud, cantillation, quotes, honorifics, and Latin diacritics.
 */
export function normalizeResearchName(raw: string): string {
  return (raw || "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[\u0591-\u05BD\u05BF-\u05C7]/g, "")
    .replace(/["'״׳“”‘’`()[\]\-–—.,]/g, " ")
    .replace(
      /\b(רבי|הרב|זצ״ל|זצל|ז״ל|זל|הי״ד|היד|ב״ר|בר|מרן|הקדוש|rabbi|dr|mr|mrs|ms)\b/gi,
      " "
    )
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Extracts the given name (first token) from a full name string.
 */
export function extractGivenName(raw: string): string {
  const cleaned = (raw || "")
    .replace(/[\u0591-\u05BD\u05BF-\u05C7]/g, "")
    .replace(/["'״׳“”‘’()\-–—.,]/g, " ")
    .replace(/\b(רבי|הרב|זצ״ל|זצל|ז״ל|זל|הי״ד|היד|ב״ר|בר|מרן|הקדוש)\b/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!cleaned) return "";
  return cleaned.split(" ")[0] ?? "";
}

/**
 * Extracts the surname (last token) from a full name string, when at least 2 tokens exist.
 */
export function extractSurname(raw: string): string {
  const cleaned = (raw || "")
    .replace(/[\u0591-\u05BD\u05BF-\u05C7]/g, "")
    .replace(/["'״׳“”‘’()\-–—.,]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!cleaned) return "";
  const parts = cleaned.split(" ");
  if (parts.length < 2) return "";
  return parts[parts.length - 1] ?? "";
}

/**
 * Splits a full name into first and last name parts for external genealogy search forms.
 */
export function splitFullNameForSearch(person: Pick<Person, "name" | "nameEn">): {
  fullName: string;
  firstName: string;
  lastName: string;
} {
  const fullName = (person.nameEn?.trim() || person.name.trim()).replace(/\s+/g, " ");
  const parts = fullName.split(" ").filter(Boolean);
  if (parts.length === 0) return { fullName: "", firstName: "", lastName: "" };
  if (parts.length === 1) return { fullName, firstName: parts[0], lastName: "" };
  return {
    fullName,
    firstName: parts[0],
    lastName: parts[parts.length - 1],
  };
}

/**
 * Returns true if the person is considered deceased based on flags or recorded death metadata.
 */
export function isDeceasedPerson(person: Pick<Person, "isAlive" | "deathYear" | "hebrewDeathDate">): boolean {
  return !person.isAlive || person.deathYear !== undefined || Boolean(person.hebrewDeathDate?.trim());
}

/**
 * Returns the person's effective birth year from `birthYear` or ISO `birthDate`.
 */
export function effectiveBirthYear(person: Pick<Person, "birthYear" | "birthDate">): number | undefined {
  if (person.birthYear !== undefined) return person.birthYear;
  if (person.birthDate) {
    const match = person.birthDate.match(/^(\d{4})-/);
    if (match) return Number(match[1]);
  }
  return undefined;
}

/**
 * Returns true if the person has a real profile photo (either unified WebP portrait or profileImageUrl).
 */
export function hasRealProfilePhoto(person: Pick<Person, "id" | "profileImageUrl">): boolean {
  return hasUnifiedPortrait(person.id) || Boolean(person.profileImageUrl?.trim());
}

/**
 * Builds a reusable, memoizable research index over the FamilyGraph.
 * Uses `computeLayout` for deterministic generation numbers matching the Tree Map.
 */
export function buildResearchGraphIndex(graph: FamilyGraph): ResearchGraphIndex {
  const peopleById = new Map<string, Person>(graph.people.map(p => [p.id, p]));
  const parentsOf = new Map<string, string[]>();
  const childrenOf = new Map<string, string[]>();
  const spousesOf = new Map<string, SpouseLink[]>();

  const pushUnique = (map: Map<string, string[]>, key: string, value: string) => {
    const arr = map.get(key);
    if (!arr) {
      map.set(key, [value]);
    } else if (!arr.includes(value)) {
      arr.push(value);
    }
  };

  const addSpouse = (personId: string, spouseId: string, rel: Relationship) => {
    const list = spousesOf.get(personId) ?? [];
    const existing = list.find(s => s.spouseId === spouseId);
    if (!existing) {
      list.push({ spouseId, hebrewMarriageDate: rel.hebrewMarriageDate?.trim() || undefined });
      spousesOf.set(personId, list);
    } else if (!existing.hebrewMarriageDate && rel.hebrewMarriageDate?.trim()) {
      existing.hebrewMarriageDate = rel.hebrewMarriageDate.trim();
    }
  };

  for (const rel of graph.relationships) {
    if (!peopleById.has(rel.sourceId) || !peopleById.has(rel.targetId)) continue;
    if (rel.type === "parent") {
      pushUnique(childrenOf, rel.sourceId, rel.targetId);
      pushUnique(parentsOf, rel.targetId, rel.sourceId);
    } else if (rel.type === "spouse") {
      addSpouse(rel.sourceId, rel.targetId, rel);
      addSpouse(rel.targetId, rel.sourceId, rel);
    }
  }

  const layout = calculateFamilyLayout(graph);
  const generationById = new Map<string, number>();
  let maxGeneration = 1;
  for (const positioned of layout.people) {
    const gen = Math.max(1, positioned.level + 1);
    generationById.set(positioned.id, gen);
    if (gen > maxGeneration) maxGeneration = gen;
  }

  const descendantCountOf = new Map<string, number>();
  for (const person of graph.people) {
    const desc = descendants(graph, person.id);
    descendantCountOf.set(person.id, Math.max(0, desc.size - 1));
  }

  return {
    graph,
    peopleById,
    parentsOf,
    childrenOf,
    spousesOf,
    generationById,
    maxGeneration,
    descendantCountOf,
  };
}
